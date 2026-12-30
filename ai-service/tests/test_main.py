from contextlib import redirect_stdout
from io import BytesIO, StringIO
import os
from types import SimpleNamespace
import unittest
from unittest.mock import patch

from fastapi import HTTPException, UploadFile
from pydantic import ValidationError
from starlette.datastructures import Headers

import main
from main import FeatureInput, PredictionOutput, predict_learning_performance


class FeatureInputTests(unittest.TestCase):
    def setUp(self):
        self.payload = {
            "user_id": "test-user",
            "card_id": "test-card",
            "difficulty_level": 2,
            "recent_accuracy": 0.8,
            "avg_response_time_ms": 2000,
            "consecutive_correct": 2,
            "streak": 3,
            "review_count": 1,
        }

    def test_accepts_valid_learning_features(self):
        result = FeatureInput.model_validate(self.payload)
        self.assertEqual(result.card_id, "test-card")

    def test_rejects_values_outside_model_training_domain(self):
        for field, value in (
            ("difficulty_level", 4),
            ("recent_accuracy", 1.1),
            ("avg_response_time_ms", 0),
            ("review_count", 0),
        ):
            with self.subTest(field=field):
                with self.assertRaises(ValidationError):
                    FeatureInput.model_validate({**self.payload, field: value})

    def test_rejects_invalid_prediction_output(self):
        with self.assertRaises(ValidationError):
            PredictionOutput(
                card_id="test-card",
                success_probability=1.1,
                predicted_outcome=1,
                recommended_action="challenge_mode",
                model_version="test",
                key_factor="test",
            )

        with self.assertRaises(ValidationError):
            PredictionOutput(
                card_id="test-card",
                success_probability=0.9,
                predicted_outcome=1,
                recommended_action="unknown",
                model_version="test",
                key_factor="test",
            )


class PredictionTests(unittest.TestCase):
    def setUp(self):
        self.payload = FeatureInput(
            user_id="test-user",
            card_id="test-card",
            difficulty_level=2,
            recent_accuracy=0.8,
            avg_response_time_ms=2000,
            consecutive_correct=2,
            streak=3,
            review_count=1,
        )

    def test_uses_loaded_model_and_preserves_feature_order(self):
        expected_features = [
            "difficulty_level",
            "recent_accuracy",
            "avg_response_time_ms",
            "consecutive_correct",
            "streak",
            "review_count",
            "accuracy_per_second",
            "retention_momentum",
            "confidence_index",
            "difficulty_challenge",
        ]

        class FakeModel:
            def predict_proba(self, sample):
                self.assert_feature_order = list(sample.columns)
                return [[0.1, 0.9]]

            def predict(self, sample):
                return [1]

        fake_model = FakeModel()
        bundle = {"model": fake_model, "feature_names": expected_features}
        with patch.object(main, "pipeline_bundle", bundle):
            result = predict_learning_performance(self.payload)

        self.assertEqual(fake_model.assert_feature_order, expected_features)
        self.assertEqual(result.success_probability, 0.9)
        self.assertEqual(result.recommended_action, "challenge_mode")
        self.assertEqual(result.model_version, "RandomForest-Tuned-v2.0")

    def test_returns_bounded_heuristic_when_model_is_unavailable(self):
        with patch.object(main, "pipeline_bundle", None):
            result = predict_learning_performance(self.payload)

        self.assertEqual(result.model_version, "Heuristic-Fallback")
        self.assertGreaterEqual(result.success_probability, 0)
        self.assertLessEqual(result.success_probability, 1)

    def test_cors_credentials_are_disabled_for_wildcard_origins(self):
        cors_middleware = next(
            middleware
            for middleware in main.app.user_middleware
            if middleware.cls.__name__ == "CORSMiddleware"
        )
        self.assertEqual(cors_middleware.kwargs["allow_origins"], ["*"])
        self.assertFalse(cors_middleware.kwargs["allow_credentials"])

    def test_selects_review_action_for_low_model_probability(self):
        class FakeModel:
            def predict_proba(self, sample):
                return [[0.7, 0.3]]

            def predict(self, sample):
                return [0]

        bundle = {
            "model": FakeModel(),
            "feature_names": [
                "difficulty_level",
                "recent_accuracy",
                "avg_response_time_ms",
                "consecutive_correct",
                "streak",
                "review_count",
                "accuracy_per_second",
                "retention_momentum",
                "confidence_index",
                "difficulty_challenge",
            ],
        }
        with patch.object(main, "pipeline_bundle", bundle):
            result = predict_learning_performance(self.payload)

        self.assertEqual(result.recommended_action, "review_now")


class ModelStartupTests(unittest.TestCase):
    def test_model_load_failure_logs_safely_on_legacy_windows_encodings(self):
        output = StringIO()
        with (
            patch.object(main.os.path, "exists", return_value=True),
            patch.object(main.joblib, "load", side_effect=ValueError("模型加载失败")),
            redirect_stdout(output),
        ):
            main.load_ai_model()

        message = output.getvalue()
        self.assertTrue(message.isascii())
        self.assertIn("using heuristic fallback", message)
        self.assertIn("\\u6a21", message)


class TranscriptionTests(unittest.TestCase):
    @staticmethod
    def make_upload(content, content_type="audio/mp4"):
        return UploadFile(
            filename="speech.m4a",
            file=BytesIO(content),
            headers=Headers({"content-type": content_type}),
        )

    def test_transcribes_supported_audio_and_removes_temporary_file(self):
        seen = {}

        class FakeModel:
            def transcribe(self, path, **options):
                seen["path"] = path
                with open(path, "rb") as audio_file:
                    seen["audio"] = audio_file.read()
                seen["options"] = options
                return [
                    SimpleNamespace(text=" hello"),
                    SimpleNamespace(text=" world "),
                ], None

        upload = self.make_upload(b"audio bytes")
        with patch.object(main, "get_speech_model", return_value=FakeModel()):
            result = main.transcribe_speech(upload, "sentence", "hello world")

        self.assertEqual(result.transcript, "hello world")
        self.assertEqual(seen["audio"], b"audio bytes")
        self.assertEqual(seen["options"]["language"], "en")
        self.assertEqual(seen["options"]["beam_size"], 1)
        self.assertTrue(seen["options"]["vad_filter"])
        self.assertNotIn("hotwords", seen["options"])
        self.assertFalse(os.path.exists(seen["path"]))
        self.assertTrue(upload.file.closed)

    def test_word_mode_uses_target_context_and_keeps_short_speech_out_of_vad(self):
        seen = {}

        class FakeModel:
            def transcribe(self, path, **options):
                seen["options"] = options
                return [SimpleNamespace(text=" microservice ")], None

        with patch.object(main, "get_speech_model", return_value=FakeModel()):
            result = main.transcribe_speech(
                self.make_upload(b"audio bytes"),
                "word",
                "microservice",
            )

        self.assertEqual(result.transcript, "microservice")
        self.assertEqual(seen["options"]["initial_prompt"], "microservice")
        self.assertEqual(seen["options"]["hotwords"], "microservice")
        self.assertEqual(seen["options"]["beam_size"], 5)
        self.assertFalse(seen["options"]["vad_filter"])

    def test_rejects_unsupported_audio_format(self):
        upload = self.make_upload(b"audio bytes", "text/plain")
        with self.assertRaises(HTTPException) as error:
            main.transcribe_speech(upload, "sentence", "hello world")

        self.assertEqual(error.exception.status_code, 415)
        self.assertTrue(upload.file.closed)

    def test_rejects_empty_and_oversized_recordings(self):
        with self.assertRaises(HTTPException) as empty_error:
            main.transcribe_speech(self.make_upload(b""), "sentence", "hello world")
        self.assertEqual(empty_error.exception.status_code, 422)

        with patch.object(main, "MAX_AUDIO_UPLOAD_BYTES", 4):
            with self.assertRaises(HTTPException) as size_error:
                main.transcribe_speech(
                    self.make_upload(b"12345"),
                    "sentence",
                    "hello world",
                )
        self.assertEqual(size_error.exception.status_code, 413)

    def test_model_failure_returns_service_unavailable_and_removes_audio_file(self):
        temp_paths = []

        def fail_transcription(path, mode, target_text):
            temp_paths.append(path)
            raise RuntimeError("model unavailable")

        upload = self.make_upload(b"audio bytes")
        with patch.object(main, "transcribe_audio_file", side_effect=fail_transcription):
            with self.assertLogs("main", level="ERROR"):
                with self.assertRaises(HTTPException) as error:
                    main.transcribe_speech(upload, "sentence", "hello world")

        self.assertEqual(error.exception.status_code, 503)
        self.assertFalse(os.path.exists(temp_paths[0]))
        self.assertTrue(upload.file.closed)


if __name__ == "__main__":
    unittest.main()
