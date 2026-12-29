export interface GrammarQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface GrammarTense {
  id: string;
  title: string;
  shortTitle: string;
  formula: string;
  uses: string[];
  signalWords: string[];
  examples: string[];
  questions: GrammarQuestion[];
}

export const GRAMMAR_TENSES: GrammarTense[] = [
  {
    id: 'present-simple',
    shortTitle: 'Hiện tại đơn',
    title: 'Thì hiện tại đơn (Present Simple)',
    formula: 'Khẳng định: S + V(s/es) / am/is/are + A\nPhủ định: S + do/does not + V / am/is/are not + A\nNghi vấn: Do/Does + S + V? / Am/Is/Are + S + A?',
    uses: ['Diễn tả thói quen, hành động lặp lại', 'Diễn tả sự thật hiển nhiên hoặc lịch trình cố định', 'Miêu tả trạng thái, tính chất hoặc cảm xúc'],
    signalWords: ['always', 'usually', 'often', 'sometimes', 'every day', 'on Mondays'],
    examples: ['She goes to school every day.', 'Water boils at 100°C.', 'The train leaves at 8 p.m.'],
    questions: [
      { id: 'ps-1', prompt: 'She ___ coffee every morning.', options: ['drink', 'drinks', 'is drinking', 'drank'], correctIndex: 1, explanation: 'Chủ ngữ số ít "She" đi với động từ thêm s/es ở thì hiện tại đơn.' },
      { id: 'ps-2', prompt: 'The Earth ___ around the Sun.', options: ['move', 'moves', 'is moving', 'moved'], correctIndex: 1, explanation: 'Sự thật khoa học dùng thì hiện tại đơn.' },
      { id: 'ps-3', prompt: '___ you usually take the bus?', options: ['Do', 'Does', 'Are', 'Have'], correctIndex: 0, explanation: '"You" dùng trợ động từ "do" trong câu nghi vấn.' },
      { id: 'ps-4', prompt: 'Tom and Lucy ___ in Hanoi.', options: ['lives', 'live', 'is living', 'are live'], correctIndex: 1, explanation: 'Chủ ngữ số nhiều "Tom and Lucy" đi với động từ nguyên mẫu.' },
      { id: 'ps-5', prompt: 'I ___ watch TV late at night.', options: ['not', 'does not', 'do not', 'am not'], correctIndex: 2, explanation: '"I" dùng "do not" để phủ định ở hiện tại đơn.' },
    ],
  },
  {
    id: 'present-continuous',
    shortTitle: 'Hiện tại tiếp diễn',
    title: 'Thì hiện tại tiếp diễn (Present Continuous)',
    formula: 'Khẳng định: S + am/is/are + V-ing\nPhủ định: S + am/is/are not + V-ing\nNghi vấn: Am/Is/Are + S + V-ing?',
    uses: ['Diễn tả hành động đang xảy ra tại thời điểm nói', 'Diễn tả kế hoạch hoặc sự sắp xếp trong tương lai gần', 'Diễn tả xu hướng hoặc thay đổi đang diễn ra'],
    signalWords: ['now', 'right now', 'at the moment', 'today', 'Look!', 'Listen!'],
    examples: ['I am reading an English book now.', 'They are meeting at 7 p.m. tonight.', 'The weather is getting colder.'],
    questions: [
      { id: 'pc-1', prompt: 'My mother ___ dinner now.', options: ['cooks', 'is cooking', 'cook', 'has cooked'], correctIndex: 1, explanation: 'Hành động đang diễn ra tại thời điểm nói dùng hiện tại tiếp diễn.' },
      { id: 'pc-2', prompt: 'Listen! The baby ___.', options: ['cries', 'is crying', 'cry', 'cried'], correctIndex: 1, explanation: '"Listen!" báo hiệu hành động đang xảy ra.' },
      { id: 'pc-3', prompt: 'We ___ to Da Nang next week.', options: ['travel', 'are traveling', 'have traveled', 'travelled'], correctIndex: 1, explanation: 'Kế hoạch đã được sắp xếp trong tương lai gần có thể dùng hiện tại tiếp diễn.' },
      { id: 'pc-4', prompt: '___ he doing his homework at the moment?', options: ['Do', 'Does', 'Is', 'Are'], correctIndex: 2, explanation: '"He" đi với "is" trong câu nghi vấn hiện tại tiếp diễn.' },
      { id: 'pc-5', prompt: 'Lan is not ___ online now.', options: ['work', 'worked', 'working', 'works'], correctIndex: 2, explanation: 'Sau "is not" dùng động từ thêm -ing.' },
    ],
  },
  {
    id: 'present-perfect',
    shortTitle: 'Hiện tại hoàn thành',
    title: 'Thì hiện tại hoàn thành (Present Perfect)',
    formula: 'Khẳng định: S + have/has + V3/ed\nPhủ định: S + have/has not + V3/ed\nNghi vấn: Have/Has + S + V3/ed?',
    uses: ['Diễn tả trải nghiệm cho đến hiện tại', 'Diễn tả hành động bắt đầu trong quá khứ và còn tiếp tục', 'Diễn tả kết quả có ảnh hưởng đến hiện tại'],
    signalWords: ['already', 'yet', 'just', 'ever', 'never', 'since', 'for', 'so far'],
    examples: ['I have visited Hue twice.', 'She has lived here since 2020.', 'We have just finished the task.'],
    questions: [
      { id: 'pp-1', prompt: 'They ___ to Japan before.', options: ['go', 'went', 'have gone', 'are going'], correctIndex: 2, explanation: 'Trải nghiệm trong quá khứ dùng hiện tại hoàn thành.' },
      { id: 'pp-2', prompt: 'Mai ___ her keys. She cannot enter.', options: ['loses', 'lost', 'has lost', 'is losing'], correctIndex: 2, explanation: 'Hành động làm mất chìa khóa tạo kết quả ở hiện tại.' },
      { id: 'pp-3', prompt: 'I have known him ___ childhood.', options: ['for', 'since', 'from', 'at'], correctIndex: 1, explanation: '"Since" đi với mốc thời gian; "for" đi với khoảng thời gian.' },
      { id: 'pp-4', prompt: 'Have you ___ this movie yet?', options: ['see', 'seeing', 'seen', 'saw'], correctIndex: 2, explanation: 'Sau "have/has" dùng động từ phân từ hai.' },
      { id: 'pp-5', prompt: 'We have studied English ___ three years.', options: ['since', 'for', 'ago', 'last'], correctIndex: 1, explanation: '"Three years" là khoảng thời gian nên dùng "for".' },
    ],
  },
  {
    id: 'present-perfect-continuous',
    shortTitle: 'HT hoàn thành tiếp diễn',
    title: 'Thì hiện tại hoàn thành tiếp diễn (Present Perfect Continuous)',
    formula: 'Khẳng định: S + have/has been + V-ing\nPhủ định: S + have/has not been + V-ing\nNghi vấn: Have/Has + S + been + V-ing?',
    uses: ['Nhấn mạnh hành động bắt đầu trong quá khứ và vẫn đang tiếp tục', 'Nhấn mạnh tính liên tục hoặc độ dài của hành động', 'Giải thích kết quả hiện tại bằng hành động vừa hoặc đang xảy ra'],
    signalWords: ['for', 'since', 'all day', 'recently', 'how long'],
    examples: ['She has been studying for three hours.', 'It has been raining all morning.', 'How long have you been waiting?'],
    questions: [
      { id: 'ppc-1', prompt: 'I ___ for the bus for 20 minutes.', options: ['have waited', 'have been waiting', 'wait', 'am wait'], correctIndex: 1, explanation: 'Nhấn mạnh hành động chờ kéo dài đến hiện tại.' },
      { id: 'ppc-2', prompt: 'It ___ all day, so the street is wet.', options: ['rains', 'rained', 'has been raining', 'is rain'], correctIndex: 2, explanation: 'Hành động mưa kéo dài và có kết quả ở hiện tại.' },
      { id: 'ppc-3', prompt: 'How long ___ you been learning French?', options: ['do', 'did', 'are', 'have'], correctIndex: 3, explanation: 'Câu hỏi hiện tại hoàn thành tiếp diễn dùng "have/has".' },
      { id: 'ppc-4', prompt: 'They ___ since 8 a.m.', options: ['worked', 'have worked', 'have been working', 'work'], correctIndex: 2, explanation: 'Mốc "since 8 a.m." cùng tính liên tục nên dùng hoàn thành tiếp diễn.' },
      { id: 'ppc-5', prompt: 'She has been ___ very hard lately.', options: ['work', 'worked', 'working', 'works'], correctIndex: 2, explanation: '"have/has been" đi với động từ thêm -ing.' },
    ],
  },
  {
    id: 'past-simple',
    shortTitle: 'Quá khứ đơn',
    title: 'Thì quá khứ đơn (Past Simple)',
    formula: 'Khẳng định: S + V2/ed\nPhủ định: S + did not + V\nNghi vấn: Did + S + V?',
    uses: ['Diễn tả hành động đã hoàn thành tại một thời điểm xác định trong quá khứ', 'Diễn tả chuỗi hành động kế tiếp trong quá khứ', 'Diễn tả thói quen trong quá khứ'],
    signalWords: ['yesterday', 'last week', 'ago', 'in 2020', 'when'],
    examples: ['I visited Da Nang last summer.', 'She got up, brushed her teeth and left.', 'Did you see the movie yesterday?'],
    questions: [
      { id: 'pas-1', prompt: 'We ___ in the village last summer.', options: ['stay', 'stayed', 'have stayed', 'are staying'], correctIndex: 1, explanation: '"Last summer" là thời điểm quá khứ dùng past simple.' },
      { id: 'pas-2', prompt: 'She ___ to school yesterday.', options: ['did not walked', 'did not walk', 'does not walk', 'has not walk'], correctIndex: 1, explanation: 'Câu phủ định quá khứ dùng "did not" và động từ nguyên mẫu.' },
      { id: 'pas-3', prompt: '___ you call him last night?', options: ['Do', 'Did', 'Are', 'Have'], correctIndex: 1, explanation: 'Câu nghi vấn quá khứ dùng "did".' },
      { id: 'pas-4', prompt: 'The bus ___ ten minutes ago.', options: ['leave', 'leaves', 'left', 'has left'], correctIndex: 2, explanation: '"Ago" là dấu hiệu của thì quá khứ đơn.' },
      { id: 'pas-5', prompt: 'My grandfather ___ a lot of books.', options: ['read', 'reads', 'is reading', 'has read'], correctIndex: 0, explanation: '"Read" là dạng quá khứ của từ read; ngữ nghĩa xác định thì quá khứ.' },
    ],
  },
  {
    id: 'past-continuous',
    shortTitle: 'Quá khứ tiếp diễn',
    title: 'Thì quá khứ tiếp diễn (Past Continuous)',
    formula: 'Khẳng định: S + was/were + V-ing\nPhủ định: S + was/were not + V-ing\nNghi vấn: Was/Were + S + V-ing?',
    uses: ['Diễn tả hành động đang xảy ra tại một thời điểm cụ thể trong quá khứ', 'Diễn tả một hành động đang xảy ra thì hành động khác xen vào', 'Diễn tả hai hành động song song trong quá khứ'],
    signalWords: ['at 9 p.m.', 'while', 'when', 'at that time'],
    examples: ['At 9 p.m. I was watching TV.', 'It was raining when I left.', 'While I was cooking, he was reading.'],
    questions: [
      { id: 'pac-1', prompt: 'At 8 p.m. yesterday, she ___ her homework.', options: ['did', 'was doing', 'has done', 'did do'], correctIndex: 1, explanation: 'Thời điểm cụ thể trong quá khứ dùng quá khứ tiếp diễn.' },
      { id: 'pac-2', prompt: 'When I arrived, they ___.', options: ['were eating', 'ate', 'eat', 'have eaten'], correctIndex: 0, explanation: 'Hành động đang diễn ra khi hành động khác xen vào.' },
      { id: 'pac-3', prompt: 'I was watching TV ___ she was cooking.', options: ['while', 'since', 'for', 'because'], correctIndex: 0, explanation: '"While" nối hai hành động song song.' },
      { id: 'pac-4', prompt: '___ it raining when you left?', options: ['Did', 'Was', 'Were', 'Has'], correctIndex: 1, explanation: '"It" dùng "was" trong câu nghi vấn quá khứ tiếp diễn.' },
      { id: 'pac-5', prompt: 'They ___ football at that time.', options: ['played', 'were playing', 'are playing', 'have played'], correctIndex: 1, explanation: 'Hành động kéo dài tại một thời điểm quá khứ dùng quá khứ tiếp diễn.' },
    ],
  },
  {
    id: 'past-perfect',
    shortTitle: 'Quá khứ hoàn thành',
    title: 'Thì quá khứ hoàn thành (Past Perfect)',
    formula: 'Khẳng định: S + had + V3/ed\nPhủ định: S + had not + V3/ed\nNghi vấn: Had + S + V3/ed?',
    uses: ['Diễn tả hành động xảy ra trước một hành động khác trong quá khứ', 'Diễn tả hành động hoàn thành trước một thời điểm quá khứ', 'Thường dùng trong câu có "before", "after", "by the time"'],
    signalWords: ['before', 'after', 'by the time', 'already', 'when'],
    examples: ['I had eaten before he arrived.', 'By 10 p.m., they had finished.', 'After she had called, we left.'],
    questions: [
      { id: 'pap-1', prompt: 'Before I arrived, they ___ dinner.', options: ['finish', 'finished', 'had finished', 'were finishing'], correctIndex: 2, explanation: 'Hành động ăn tối hoàn thành trước lúc tôi đến.' },
      { id: 'pap-2', prompt: 'By the time the movie started, we ___ our seats.', options: ['find', 'found', 'had found', 'were finding'], correctIndex: 2, explanation: 'Hành động tìm chỗ hoàn thành trước thời điểm phim bắt đầu.' },
      { id: 'pap-3', prompt: 'She went out after I ___ her.', options: ['call', 'called', 'had called', 'was calling'], correctIndex: 2, explanation: 'Việc gọi xảy ra trước hành động ra ngoài.' },
      { id: 'pap-4', prompt: 'Had he ___ the report before noon?', options: ['finish', 'finishes', 'finished', 'was finishing'], correctIndex: 2, explanation: 'Sau "had" dùng động từ phân từ hai.' },
      { id: 'pap-5', prompt: 'We had already ___ by the time the bus came.', options: ['leave', 'left', 'leaving', 'leaves'], correctIndex: 1, explanation: '"Had already" đi với động từ phân từ hai "left".' },
    ],
  },
  {
    id: 'past-perfect-continuous',
    shortTitle: 'QK hoàn thành tiếp diễn',
    title: 'Thì quá khứ hoàn thành tiếp diễn (Past Perfect Continuous)',
    formula: 'Khẳng định: S + had been + V-ing\nPhủ định: S + had not been + V-ing\nNghi vấn: Had + S + been + V-ing?',
    uses: ['Nhấn mạnh hành động kéo dài trước một thời điểm hoặc hành động khác trong quá khứ', 'Giải thích nguyên nhân của kết quả trong quá khứ', 'Nhấn mạnh tính liên tục của hành động'],
    signalWords: ['for', 'since', 'before', 'by the time', 'how long'],
    examples: ['He had been working for hours before I called.', 'Her eyes were red because she had been crying.', 'We had been waiting since 7 p.m.'],
    questions: [
      { id: 'papc-1', prompt: 'She was tired because she ___ all day.', options: ['worked', 'had worked', 'had been working', 'was working'], correctIndex: 2, explanation: 'Hành động làm việc kéo dài trước khi dẫn đến trạng thái mệt.' },
      { id: 'papc-2', prompt: 'How long ___ they been waiting before the train arrived?', options: ['do', 'did', 'have', 'had'], correctIndex: 3, explanation: 'Câu hỏi quá khứ hoàn thành tiếp diễn dùng "had".' },
      { id: 'papc-3', prompt: 'It ___ for hours before the rain stopped.', options: ['had been raining', 'rained', 'was raining', 'has rained'], correctIndex: 0, explanation: 'Nhấn mạnh hành động mưa kéo dài trước thời điểm dừng.' },
      { id: 'papc-4', prompt: 'I had been ___ since 6 a.m. when he woke up.', options: ['study', 'studied', 'studying', 'studies'], correctIndex: 2, explanation: 'Cấu trúc "had been" đi với động từ thêm -ing.' },
      { id: 'papc-5', prompt: 'They had been living there ___ ten years before moving.', options: ['since', 'for', 'ago', 'on'], correctIndex: 1, explanation: '"Ten years" là khoảng thời gian nên dùng "for".' },
    ],
  },
  {
    id: 'future-simple',
    shortTitle: 'Tương lai đơn',
    title: 'Thì tương lai đơn (Future Simple)',
    formula: 'Khẳng định: S + will + V\nPhủ định: S + will not (won’t) + V\nNghi vấn: Will + S + V?',
    uses: ['Diễn tả quyết định tự phát khi nói', 'Dự đoán không có căn cứ chắc chắn', 'Đưa ra lời hứa, đề nghị, yêu cầu hoặc cảnh báo'],
    signalWords: ['tomorrow', 'next week', 'soon', 'I think', 'probably'],
    examples: ['I will call you tomorrow.', 'I think it will rain.', 'Don’t worry. I’ll help you.'],
    questions: [
      { id: 'fs-1', prompt: 'I think she ___ the exam.', options: ['passes', 'passed', 'will pass', 'is passing'], correctIndex: 2, explanation: 'Dự đoán với "I think" thường dùng tương lai đơn.' },
      { id: 'fs-2', prompt: 'I promise I ___ your secret.', options: ['not tell', 'won’t tell', 'did not tell', 'don’t tell'], correctIndex: 1, explanation: 'Lời hứa dùng "will/won’t".' },
      { id: 'fs-3', prompt: '___ you help me move this table?', options: ['Do', 'Did', 'Will', 'Are'], correctIndex: 2, explanation: 'Câu đề nghị/nhờ giúp dùng "will" trong tương lai đơn.' },
      { id: 'fs-4', prompt: 'We ___ next Sunday. The trip is not planned yet.', options: ['go', 'went', 'will go', 'are going'], correctIndex: 2, explanation: 'Kế hoạch chưa chắc chắn có thể dùng tương lai đơn.' },
      { id: 'fs-5', prompt: 'The phone is ringing. I ___ answer it.', options: ['will', 'am', 'did', 'have'], correctIndex: 0, explanation: 'Quyết định tự phát tại thời điểm nói dùng "will".' },
    ],
  },
  {
    id: 'future-continuous',
    shortTitle: 'Tương lai tiếp diễn',
    title: 'Thì tương lai tiếp diễn (Future Continuous)',
    formula: 'Khẳng định: S + will be + V-ing\nPhủ định: S + will not be + V-ing\nNghi vấn: Will + S + be + V-ing?',
    uses: ['Diễn tả hành động đang diễn ra tại một thời điểm xác định trong tương lai', 'Diễn tả hành động sẽ xảy ra như một phần của kế hoạch', 'Lịch sự hỏi về kế hoạch của người khác'],
    signalWords: ['at 8 p.m. tomorrow', 'this time next week', 'while'],
    examples: ['At 8 p.m. tomorrow, I will be studying.', 'This time next week, we will be flying to Hanoi.', 'Will you be using the car tonight?'],
    questions: [
      { id: 'fc-1', prompt: 'This time tomorrow, we ___ on a beach.', options: ['will lie', 'will be lying', 'lie', 'are lying'], correctIndex: 1, explanation: 'Hành động đang diễn ra tại thời điểm tương lai dùng tương lai tiếp diễn.' },
      { id: 'fc-2', prompt: 'At 10 p.m., she ___ TV.', options: ['watches', 'is watching', 'will be watching', 'watched'], correctIndex: 2, explanation: 'Thời điểm tương lai + hành động đang diễn ra.' },
      { id: 'fc-3', prompt: '___ you be working at 9 a.m. tomorrow?', options: ['Are', 'Do', 'Will', 'Have'], correctIndex: 2, explanation: 'Câu nghi vấn tương lai tiếp diễn bắt đầu bằng "Will".' },
      { id: 'fc-4', prompt: 'While you are sleeping, I ___ on the report.', options: ['work', 'worked', 'will be working', 'have worked'], correctIndex: 2, explanation: 'Hành động tương lai xảy ra song song dùng tương lai tiếp diễn.' },
      { id: 'fc-5', prompt: 'They will not ___ at noon because they will be resting.', options: ['travel', 'travelling', 'be travelling', 'travels'], correctIndex: 2, explanation: 'Cấu trúc phủ định tương lai tiếp diễn: will not be + V-ing.' },
    ],
  },
  {
    id: 'future-perfect',
    shortTitle: 'Tương lai hoàn thành',
    title: 'Thì tương lai hoàn thành (Future Perfect)',
    formula: 'Khẳng định: S + will have + V3/ed\nPhủ định: S + will not have + V3/ed\nNghi vấn: Will + S + have + V3/ed?',
    uses: ['Diễn tả hành động hoàn thành trước một thời điểm trong tương lai', 'Diễn tả hành động đã hoàn thành trước một hành động tương lai khác'],
    signalWords: ['by', 'by the time', 'before', 'by 2028', 'by next month'],
    examples: ['I will have finished the project by Friday.', 'By 2030, she will have graduated.', 'We will have arrived before dinner starts.'],
    questions: [
      { id: 'fp-1', prompt: 'By 9 p.m., he ___ the report.', options: ['finishes', 'will finish', 'will have finished', 'finished'], correctIndex: 2, explanation: 'Hành động hoàn thành trước 9 p.m. dùng tương lai hoàn thành.' },
      { id: 'fp-2', prompt: 'By next week, they ___ the house.', options: ['have sold', 'will sell', 'will have sold', 'sold'], correctIndex: 2, explanation: 'Dấu hiệu "by next week" kết hợp tương lai hoàn thành.' },
      { id: 'fp-3', prompt: 'She ___ before you arrive.', options: ['leave', 'will leave', 'will have left', 'leaves'], correctIndex: 2, explanation: 'Hành động rời đi hoàn thành trước hành động đến của bạn.' },
      { id: 'fp-4', prompt: '___ you have finished the work by tomorrow?', options: ['Did', 'Do', 'Have', 'Will'], correctIndex: 3, explanation: 'Câu nghi vấn tương lai hoàn thành bắt đầu bằng "Will".' },
      { id: 'fp-5', prompt: 'We will not ___ our course by next month.', options: ['complete', 'completed', 'have completed', 'completing'], correctIndex: 2, explanation: 'Cấu trúc phủ định: will not have + V3/ed.' },
    ],
  },
  {
    id: 'future-perfect-continuous',
    shortTitle: 'TT hoàn thành tiếp diễn',
    title: 'Thì tương lai hoàn thành tiếp diễn (Future Perfect Continuous)',
    formula: 'Khẳng định: S + will have been + V-ing\nPhủ định: S + will not have been + V-ing\nNghi vấn: Will + S + have been + V-ing?',
    uses: ['Nhấn mạnh một hành động sẽ kéo dài liên tục đến một thời điểm trong tương lai', 'Nhấn mạnh độ dài hoặc tính liên tục của hành động'],
    signalWords: ['by ... for', 'by the time', 'for', 'for 10 years'],
    examples: ['By 2028, I will have been working here for 10 years.', 'By next month, she will have been studying English for 5 years.'],
    questions: [
      { id: 'fpc-1', prompt: 'By July, I ___ here for five years.', options: ['will work', 'will have worked', 'will have been working', 'work'], correctIndex: 2, explanation: 'Nhấn mạnh hành động kéo dài liên tục đến tháng 7.' },
      { id: 'fpc-2', prompt: 'By next month, they ___ for 12 hours.', options: ['will work', 'will have worked', 'will have been working', 'are working'], correctIndex: 2, explanation: 'Cần tương lai hoàn thành tiếp diễn để nhấn mạnh độ dài hành động.' },
      { id: 'fpc-3', prompt: 'She will have been ___ English for 8 years by 2027.', options: ['learn', 'learned', 'learning', 'learns'], correctIndex: 2, explanation: 'Cấu trúc "will have been" đi với động từ thêm -ing.' },
      { id: 'fpc-4', prompt: '___ he have been waiting for two hours by then?', options: ['Did', 'Was', 'Will', 'Does'], correctIndex: 2, explanation: 'Câu nghi vấn tương lai hoàn thành tiếp diễn bắt đầu bằng "Will".' },
      { id: 'fpc-5', prompt: 'By the time you arrive, I ___ since morning.', options: ['will have been waiting', 'will wait', 'waited', 'am waiting'], correctIndex: 0, explanation: 'Hành động chờ kéo dài đến thời điểm tương lai dùng tương lai hoàn thành tiếp diễn.' },
    ],
  },
  {
    id: 'near-future',
    shortTitle: 'Tương lai gần',
    title: 'Thì tương lai gần (Be going to)',
    formula: 'Khẳng định: S + am/is/are + going to + V\nPhủ định: S + am/is/are not + going to + V\nNghi vấn: Am/Is/Are + S + going to + V?',
    uses: ['Diễn tả dự định đã được lên kế hoạch trước', 'Dự đoán có căn cứ hoặc dấu hiệu rõ ràng', 'Nói về kế hoạch chắc chắn trong tương lai gần'],
    signalWords: ['look at', 'because', 'tomorrow', 'next week', 'tonight'],
    examples: ['I am going to study medicine.', 'Look at those clouds. It is going to rain.', 'They are going to move to Hue.'],
    questions: [
      { id: 'nf-1', prompt: 'Look at the clouds. It ___ rain.', options: ['will', 'is going to', 'goes to', 'went'], correctIndex: 1, explanation: 'Dấu hiệu trời mưa rõ ràng nên dùng "be going to".' },
      { id: 'nf-2', prompt: 'I ___ buy a new laptop next month.', options: ['am going to', 'go to', 'will going to', 'going'], correctIndex: 0, explanation: 'Chủ ngữ "I" đi với "am going to".' },
      { id: 'nf-3', prompt: '___ they going to visit their grandparents?', options: ['Do', 'Are', 'Will', 'Did'], correctIndex: 1, explanation: 'Câu nghi vấn với "be going to" dùng "am/is/are".' },
      { id: 'nf-4', prompt: 'She is ___ to apply for that job.', options: ['go', 'goes', 'going', 'gone'], correctIndex: 2, explanation: 'Cấu trúc cố định "be going to".' },
      { id: 'nf-5', prompt: 'We ___ to the cinema tonight. We have tickets.', options: ['are going', 'go', 'went', 'have gone'], correctIndex: 0, explanation: 'Kế hoạch đã chuẩn bị vé là dự định tương lai gần.' },
    ],
  },
];
