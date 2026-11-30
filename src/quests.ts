import type { SaveData } from './save';
// 마을 NPC 의뢰와 이야기. 진행도는 저장된 기록(도전 횟수, 최고 층, 강화 단계, 도감, 스킬 사용)에서 계산한다.
export interface Quest { title: string; goal: string; need: number; stat: (s: SaveData) => number; reward: number; story: string[]; }
const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + (b || 0), 0);
const cxCount = (s: SaveData) => Object.keys(s.codex).filter((k) => s.codex[k]).length;
export const QUESTS: Record<string, Quest[]> = {
  forge: [
    { title: '첫 불꽃', goal: '영웅 스킬을 20번 사용하기', need: 20, stat: (s) => sum(s.skills), reward: 120, story: ['스킬을 그렇게 휘둘렀으면 손에 감이 붙었겠네.', '난 원래 계단 아래 광산에서 쇠를 캐던 대장장이였어. 어느 날부터 광석이 속삭이기 시작했지.', '"더 내려와라"라고. 그래서 여기 올라와 불을 지핀 거야.'] },
    { title: '식지 않는 쇠', goal: '영웅 스킬을 80번 사용하기', need: 80, stat: (s) => sum(s.skills), reward: 250, story: ['대단하네. 쇠가 아니라 네 팔이 달궈졌어.', '속삭이던 광석을 한 조각 가져왔는데, 열을 가하면 이름이 보여. 탐욕, 그 한 단어야.', '이 계단은 누가 만든 걸까. 쇠도 사람도 가진 만큼 더 원하게 만드는 곳이야.'] },
    { title: '탐욕의 망치', goal: '영웅 스킬을 200번 사용하기', need: 200, stat: (s) => sum(s.skills), reward: 500, story: ['200번이라니. 이제 네가 내 망치보다 부지런하군.', '마지막 광석으로 망치 하나를 벼렸어. 쓰진 않을 거야. 이 계단 끝에서 더 큰 불을 끄는 데 쓸 사람이 필요해.', '살아서 돌아와. 식은 쇠는 다시 달굴 수 있지만 식은 사람은 어렵거든.'] },
  ],
  yard: [
    { title: '신병 교육', goal: '도전을 5회 하기', need: 5, stat: (s) => s.runs, reward: 120, story: ['다섯 번 쓰러지고 다섯 번 일어났군. 그게 훈련의 전부다.', '나는 한때 계단 탐험대의 대장이었다. 서른 명을 데리고 내려가 셋이 돌아왔지.', '그래서 가르친다. 다시는 그런 숫자를 세지 않으려고.'] },
    { title: '살아남는 법', goal: '도전을 20회 하기', need: 20, stat: (s) => s.runs, reward: 250, story: ['스무 번. 이제 두려움이 어디서 오는지 아는 얼굴이군.', '내려가면 싸우는 법보다 멈추는 법이 먼저 죽는다. 욕심이 발을 붙잡는 거지.', '탐험대가 무너진 건 괴물 때문이 아니었다. 더 가져오려고 돌아서지 못했기 때문이다.'] },
    { title: '대장의 유언', goal: '도전을 50회 하기', need: 50, stat: (s) => s.runs, reward: 500, story: ['오십 번. 이젠 내가 가르칠 게 없다.', '내 낡은 깃발을 받아라. 그 아래에서 돌아선 자들의 이름이 적혀 있다.', '이름을 늘리지 마라. 네가 마지막 한 줄이어도 좋으니 살아 돌아와라.'] },
  ],
  altar: [
    { title: '첫 거래', goal: '캠프 강화를 합쳐서 5단계 올리기', need: 5, stat: (s) => sum(s.up), reward: 120, story: ['후후, 벌써 주머니가 가벼워졌네. 좋은 손님이야.', '말해 줄게. 이 시장의 물건은 전부 계단 아래에서 올라온 거야. 주인이 없지.', '값을 치르는 건 골드지만, 진짜 대가는 다른 데서 받아 가거든.'] },
    { title: '보라빛 영수증', goal: '캠프 강화를 합쳐서 20단계 올리기', need: 20, stat: (s) => sum(s.up), reward: 250, story: ['스무 단계. 이 정도면 단골이라 불러도 되겠지?', '사실 나도 손님이었어. 한 번만 더, 한 번만 더 하다가 장사꾼이 되어 버렸지.', '그 눈빛, 알아. 가진 걸 늘리는 게 아니라 비어 있는 게 싫은 거지.'] },
    { title: '탐욕의 값', goal: '캠프 강화를 합쳐서 40단계 올리기', need: 40, stat: (s) => sum(s.up), reward: 500, story: ['마흔. 내 장부에서 가장 오래 남을 이름이야.', '마지막 비밀 하나. 이 시장의 값은 사실 이미 정해져 있어. 계단 끝의 존재가 정해 둔 거야.', '그러니까 거래의 끝에서 이기고 싶다면, 값을 안 치르는 법을 찾아. 그게 진짜 탐욕이야.'] },
  ],
  codex: [
    { title: '비석의 첫 줄', goal: '도감을 15개 발견하기', need: 15, stat: cxCount, reward: 120, story: ['허허, 비석이 환해지는구나. 열다섯 줄이 새겨졌어.', '이 비석은 계단이 생기기 전부터 서 있었다네. 내가 지킨 것이 아니라 비석이 나를 붙잡아 둔 게지.', '새겨지는 것은 네가 만난 것들이야. 만난다는 건 기억되는 것이라네.'] },
    { title: '잊힌 이름들', goal: '도감을 50개 발견하기', need: 50, stat: cxCount, reward: 250, story: ['쉰 줄이라니. 비석이 이렇게 빛나는 건 오랜만이야.', '오래전 이 계단을 내려간 이들의 이름이 맨 아래 칸에 있었어. 지금은 희미해졌지만.', '네가 새기는 한 줄 한 줄이 그들을 잊지 않게 해 준다네.'] },
    { title: '마지막 칸', goal: '도감을 100개 발견하기', need: 100, stat: cxCount, reward: 500, story: ['백 줄. 비석에 빈칸이 거의 없구나.', '마지막 칸은 비워 두었네. 거기엔 이 계단의 주인이 쓰일 자리라네.', '그 이름을 쓰는 건 너일세. 허허, 노인이 말이 길었군.'] },
  ],
  gate: [
    { title: '첫 발걸음', goal: '최고 3층에 도달하기', need: 3, stat: (s) => s.bestFloor, reward: 120, story: ['...3층. 돌아온 걸 보니 아직 쓸 만하군.', '나는 이름이 없다. 이 문을 지킨 지 너무 오래라 잊어버렸지.', '다만 알지. 내려간 이들은 대개 올라올 때 더 무거운 걸 지고 온다.'] },
    { title: '깊어지는 어둠', goal: '최고 6층에 도달하기', need: 6, stat: (s) => s.bestFloor, reward: 250, story: ['6층. 거기서 들리는 소리를 들었나? 계단이 숨 쉬는 소리다.', '이 계단은 내려가는 자의 욕심을 먹고 자란다. 더 가질수록 더 깊어지지.', '그래서 문을 지킨다. 막으려는 게 아니라, 마지막에 누가 돌아오는지 보려고.'] },
    { title: '계단의 끝', goal: '최고 9층에 도달하기', need: 9, stat: (s) => s.bestFloor, reward: 500, story: ['9층... 정말로 닿았군.', '이제 말해 주지. 나는 첫 번째로 내려간 자다. 이 투구 아래엔 아무것도 남지 않았어.', '끝까지 내려가서 계단을 멈춰 다오. 그때 이 문을 닫아도 좋겠지. 부탁이다.'] },
  ],
};
export function questState(save: SaveData, id: string) {
  const list = QUESTS[id], done = save.quest[id] || 0; const q = list[done];
  return { list, done, q, val: q ? Math.min(q.need, q.stat(save)) : 0, ready: !!q && q.stat(save) >= q.need };
}
export function anyReady(save: SaveData): string[] { return Object.keys(QUESTS).filter((id) => questState(save, id).ready); }
