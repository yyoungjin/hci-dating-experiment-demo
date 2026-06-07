export interface StepOption {
  value: string;
  label: string;
}

export interface StepConfig {
  step: number;
  question: string;
  options: StepOption[];
  stateKey: string; // 모든 질문에 대해 유연하게 string으로 변경
}

export const idealTypeSteps: StepConfig[] = [
  {
    step: 1,
    question: "상대방의 나이가 어땠으면 좋겠어?",
    options: [
      { value: '1', label: '나보다 연상' },
      { value: '2', label: '나보다 연하' },
      { value: '3', label: '나랑 같은 동갑' },
      { value: '4', label: '상관없어' },
    ],
    stateKey: 'idealAgePreference',
  },
  {
    step: 2,
    question: "담배는 평소에 펴?",
    options: [
      { value: '1', label: '응' },
      { value: '2', label: '아니' },
    ],
    stateKey: 'smokingHabit',
  },
  {
    step: 3,
    question: "평소 술자리는 얼마나 가지는 편이야?",
    options: [
      { value: '1', label: '술을 자주 마시는 편이야. (주 1회 이상)' },
      { value: '2', label: '가끔 즐기는 정도야. (월 1-2회)' },
      { value: '3', label: '거의 안마시는 편이야.' },
    ],
    stateKey: 'drinkingHabit',
  },
  {
    step: 4,
    question: "상대방의 흡연여부를 골라줘.",
    options: [
      { value: '1', label: '담배를 피면 좋을 것 같아.' },
      { value: '2', label: '담배를 안 피면 좋을 것 같아.' },
      { value: '3', label: '상관없어.' },
    ],
    stateKey: 'idealSmokingPreference',
  },
  {
    step: 5,
    question: "상대방이 술자리를 어느 정도 가졌으면 좋겠어?",
    options: [
      { value: '1', label: '자주 마셔도 괜찮아. (주 1회 이상)' },
      { value: '2', label: '가끔 즐기는 정도면 좋겠어. (월 1-2회)' },
      { value: '3', label: '거의 안 마셨으면 좋겠어.' },
    ],
    stateKey: 'idealDrinkingHabit',
  },
  {
    step: 6,
    question: "평소 내 성격을 어떻게 표현해?",
    options: [
      { value: '1', label: '활발하고 사교적인 편이야.' },
      { value: '2', label: '차분하고 조용한 편이야.' },
    ],
    stateKey: 'myPersonality',
  },
  {
    step: 7,
    question: "연애 할 때 가장 중요하게 생각하는 요소가 뭐야?",
    options: [
      { value: '1', label: '안정감이야.' },
      { value: '2', label: '설렘이야.' },
      { value: '3', label: '즐거움이야.' },
    ],
    stateKey: 'importantFactor',
  },
  {
    step: 8,
    question: "일주일에 몇 번 정도 데이트하는 게 좋아?",
    options: [
      { value: '1', label: '주 3회 정도면 좋겠어.' },
      { value: '2', label: '주 1-2회가 좋아.' },
      { value: '3', label: '2주에 1회 정도가 좋아.' },
    ],
    stateKey: 'dateFrequency',
  },
  {
    step: 9,
    question: "상대방이 오래 알고지낸 이성친구, 어디까지 허용할 수 있어?",
    options: [
      { value: '1', label: '가끔씩 밥먹는 정도는 괜찮아.' },
      { value: '2', label: '가끔 카톡으로 생일선물, 안부 묻는 정도는 괜찮아.' },
      { value: '3', label: '그냥 아무것도 안 했으면 좋겠어!' },
    ],
    stateKey: 'friendTolerance',
  },
  {
    step: 10,
    question: "데이트 비용은 어떻게 하는 게 좋아?",
    options: [
      { value: '1', label: '깔끔하게 더치페이가 좋아.' },
      { value: '2', label: '그 때 그 때 번갈아 가면서 내는 게 좋아.' },
      { value: '3', label: '돈 많이 버는 사람이 내야 된 다고 생각해!' },
    ],
    stateKey: 'dateCostStyle',
  },
  {
    step: 11,
    question: "연인과의 연락에서는",
    options: [
      { value: '1', label: '한두시간 정도에 한번씩 뭘 하고 있는지 연락을 해줘야 해.' },
      { value: '2', label: '뭘 할지 말만 해주면 몇시간이든 연락 안돼도 상관 없어.' },
      { value: '3', label: '일부로 연락 안하는 것도 아닐테고 자기 전에만 연락해도 상관없어.' },
    ],
    stateKey: 'contactStyle',
  },
  {
    step: 12,
    question: "연애에서 '개인 시간'은 얼마나 중요해? ",
    options: [
      { value: '1', label: '연인과 많은 시간을 함께하는 게 더 좋아.' },
      { value: '2', label: '나는 충분한 개인 시간이 반드시 필요해.' },
    ],
    stateKey: 'personalTimeImportance',
  },
  {
    step: 13,
    question: "의견 충돌 시에 어떻게 해결하는 것을 선호하는 편이야?",
    options: [
      { value: '1', label: '나는 대화로 즉시 해결하려고 노력해.' },
      { value: '2', label: '나는 혼자 생각할 시간을 두고 대화하는 걸 선호해.' },
      { value: '3', label: '갈등 상황은 가급적 피하려고 하는 편이야.' },
    ],
    stateKey: 'conflictResolution',
  },
]; 