# 탐욕의 계단 (Greed Stairs)

계단을 한 층씩 내려가며 몰려오는 몬스터를 자동 공격으로 쓰러뜨리는 뱀파이어 서바이버류 웹 게임입니다. 설치 없이 모바일과 데스크톱 브라우저에서 바로 실행됩니다.
죽어도 골드의 30%가 남고, 그 골드로 마을을 키우고 영구 강화를 사서 다시 내려가는 반복 성장 구조입니다.

**플레이: https://sigco3111.github.io/greed-stairs/**

| 마을 | 대장간 상점 | 영웅 선택 |
|---|---|---|
| <img src="docs/01-village.png" width="240"> | <img src="docs/02-shop.png" width="240"> | <img src="docs/03-hero-select.png" width="240"> |

| 전투 | 레벨 업 | 보스 컷인 (보스를 소환해 재현한 화면) |
|---|---|---|
| <img src="docs/04-battle.png" width="240"> | <img src="docs/05-levelup.png" width="240"> | <img src="docs/06-boss-cutin.png" width="240"> |

| 사망 정산 | 도전 종료 확인 |
|---|---|
| <img src="docs/07-defeat.png" width="240"> | <img src="docs/08-quit.png" width="240"> |

## 주요 기능
- **영웅 8명**: 기사, 무도가, 사냥꾼, 마법사, 근위기사, 투척 전사, 용병, 왕. 영웅마다 체력, 이동 속도, 시작 무기, 패시브, 스킬이 다릅니다.
- **무기 8종과 변이 7종**: 무기는 레벨업 카드로 강화하고, Lv3부터 변이(화염, 빙결, 번개, 폭발, 독, 흡혈, 암흑)를 붙입니다. 무기와 유물 조합으로 진화합니다.
- **저주 12종과 유물 10종**: 장점 하나에 단점 하나가 붙는 저주 카드, 한 판 동안 효과를 주는 유물.
- **9개 층과 보스 12종**: 3층마다 보스가 나오고 패턴을 미리 보여 줍니다(원, 선, 부채꼴). 보스는 등장과 2페이즈 돌입, 처치 때 컷인 일러스트와 대사가 나옵니다. 9층 보스를 쓰러뜨린 뒤에는 귀환하거나 끝없이 내려갈 수 있습니다.
- **층별 난이도 곡선**: 1층은 그대로 두고 2층부터 적 체력, 피해, 수, 속도가 올라갑니다. 보스 체력도 층에 따라 커집니다.
- **마을**: 대장간, 단련장, 제단과 시장, 도감 비석, 계단 입구. 건물을 증축하면 마을 모습이 바뀌고 새 강화가 열립니다. NPC마다 의뢰와 이야기가 있습니다.
- **영구 강화와 도감**: 체력, 피해, 이동, 골드, 경험치, 자석 등 강화를 골드로 구매합니다. 만난 무기, 몬스터, 유물을 도감에 모으면 영구 보너스가 열립니다.
- **난이도와 규칙 카드**: 보통, 어려움, 지옥과 골드 보너스가 붙는 규칙 카드(유리 대포, 군단 행진, 철갑 적 등)를 고를 수 있습니다.
- **도전 종료**: 전투 중 왼쪽 아래 "도전 종료"를 누르면 게임이 멈추고, 지금 종료하면 받을 정산 골드(쓰러졌을 때와 같은 30%)를 보여 줍니다. 확인하면 기록을 저장하고 마을로 돌아가며, "계속하기"를 누르면 그대로 이어집니다.
- **이동 위임과 선택 위임**: 캐릭터 이동과 레벨업 카드 선택을 자동으로 맡길 수 있고, 게임 중에도 바꿀 수 있습니다.
- **합성 사운드**: 효과음과 배경음악을 코드로 합성합니다. 설정에서 음량을 조절합니다.

## 조작
- PC: WASD 또는 방향키로 이동, 스킬은 Space, 레벨업 카드는 1~3 키 또는 클릭
- 모바일: 화면 조이스틱으로 이동, 스킬 버튼과 카드는 탭

## 저장
진행 상황(골드, 영구 강화, 도감, 의뢰, 설정)은 브라우저 localStorage에 저장되고 새로고침해도 유지됩니다. 기기와 브라우저마다 따로이며, 사이트 데이터를 지우면 사라집니다. 저장은 한 판이 끝날 때(쓰러짐, 귀환, 도전 종료) 정산과 함께 이루어지므로, 판 도중 새로고침하거나 탭을 닫으면 그 판의 골드는 잃습니다. 중간에 그만두려면 "도전 종료"를 쓰세요.

## 실행
```
npm install
npm run dev      # 개발 서버
npm run build    # dist/ 생성
```

## 기술 구성
- Vite + TypeScript, Canvas 2D 렌더링, 외부 게임 엔진 없음
- 고정 1/60초 스텝 업데이트(`src/main.ts`의 루프), 게임 규칙은 `src/game.ts`, 데이터 정의는 `src/data.ts`
- 마을 화면(`src/village.ts`)은 일러스트 배경 위에 건물 영역을 올려 선택하는 방식이고, 의뢰는 `src/quests.ts`가 저장 기록에서 진행도를 계산합니다
- 사운드는 WebAudio로 합성(`src/audio.ts`), 저장은 `src/save.ts`
- 검증용 스크립트는 `tools/`에 있습니다(헤드리스 Chrome 기반 봇 플레이, 화면 캡처, 저장 순환 점검)

```
src/    game.ts  data.ts  village.ts  quests.ts  main.ts  save.ts  audio.ts  assets.ts
public/ assets/ (heroes, bosses, creatures, tiles, fx, village, fonts)
tools/  봇 플레이, 캡처, 점검 스크립트
docs/   README 스크린샷
```

## 에셋 출처와 라이선스
모든 외부 에셋은 공개 재배포가 가능한 라이선스입니다. 각 출처 페이지에서 라이선스 표기를 직접 확인했습니다.

| 용도 | 출처 | 라이선스 |
|---|---|---|
| 영웅, 일부 보스 (LuizMelo 캐릭터) | LuizMelo, https://luizmelo.itch.io/ | CC0 |
| 드래곤 | Cethiel, "Dragon - Fully Animated", https://opengameart.org/content/dragon-fully-animated (게임용으로 축소) | CC0 |
| 미라 | skoam, "RPG boss brown mummy", https://opengameart.org/content/rpg-boss-brown-mummy | CC0 |
| 일반 몬스터, 일부 보스, 바닥 타일 | Cole Foster, "Voxel Dungeon Sprites & Tiles", https://colefoster.itch.io/voxel-dungeon-pack | CC0 |
| 이펙트 | pixelfx, Patch (Hugo Duprez, rehan-remade 각색 포함) | MIT (`public/assets/fx/PIXELFX-LICENSE.txt`, `PIXELFX-NOTICE.md`) |
| 글꼴 | Galmuri11 | SIL OFL 1.1 (`public/assets/fonts/OFL.txt`) |
| 마을 배경, NPC와 보스 컷인 일러스트 | AI 이미지 생성 도구로 이 프로젝트용으로 새로 생성 | 제3자 저작물 사용 없음 |
| 효과음, 배경음악 | 게임 코드로 직접 합성 | 외부 음원 없음 |

크레딧 표기가 필수인 에셋(CC-BY 등)은 사용하지 않았습니다. 사용 조건이 불분명한 에셋은 포함하지 않았습니다. 원작 아이디어는 patch.gg의 abyss-stairs를 참고했습니다.
게임 코드의 라이선스는 아직 지정하지 않았습니다.
