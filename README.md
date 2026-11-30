# 탐욕의 계단 (Greed Stairs)

계단을 내려가며 몰려오는 몬스터를 자동 공격으로 쓰러뜨리는 뱀파이어 서바이버류 웹 게임입니다. 모바일과 데스크톱 브라우저에서 바로 실행됩니다.

> 현재 빌드는 초기 버전(기능 1~2)입니다. 마을, 영구 성장, 유물, 저장 기능 등은 제작 중입니다.

## 현재 들어 있는 것
- 영웅 4명 선택, 자동 무기, 레벨업 카드(무기 강화, 새 무기, 패시브)
- 9개 층, 3층마다 보스(총 12종 중 층마다 무작위), 보스 패턴 예고(원, 선, 부채꼴)
- 이어 달리기 층 이동(멈춤 없이 성장 카드 6초 자동 선택), 9층 클리어 후 무한 하강 또는 귀환
- 조작: PC는 WASD/방향키(카드는 1~3), 모바일은 화면 조이스틱

## 실행
```
npm install
npm run dev      # 개발 서버
npm run build    # dist/ 생성
```
Vite + TypeScript + Canvas 2D.

## 에셋 출처와 라이선스
모든 외부 에셋은 공개 재배포가 가능한 라이선스입니다. 각 출처 페이지에서 라이선스 표기를 직접 확인했습니다.

| 용도 | 출처 | 라이선스 |
|---|---|---|
| 영웅 (Hero Knight, Hero Knight 2, Martial Hero, Huntress, Evil Wizard, Fantasy Warrior) | LuizMelo, https://luizmelo.itch.io/ | CC0 |
| 보스 (Evil Wizard 2, Evil Wizard 3, Fire Worm) | LuizMelo | CC0 |
| 드래곤 | Cethiel, "Dragon - Fully Animated", https://opengameart.org/content/dragon-fully-animated (게임용으로 축소) | CC0 |
| 미라 | skoam, "RPG boss brown mummy", https://opengameart.org/content/rpg-boss-brown-mummy | CC0 |
| 일반 몬스터, 골렘/T-rex/오크 족장 등 보스, 바닥 타일 | Cole Foster, "Voxel Dungeon Sprites & Tiles", https://colefoster.itch.io/voxel-dungeon-pack | CC0 |
| 이펙트 | pixelfx, Patch (Hugo Duprez, rehan-remade 각색 포함) | MIT (`public/assets/fx/PIXELFX-LICENSE.txt`, `PIXELFX-NOTICE.md`) |
| 글꼴 | Galmuri11 | SIL OFL 1.1 (`public/assets/fonts/OFL.txt`) |

크레딧 표기가 필수인 에셋(CC-BY 등)은 사용하지 않았습니다. 사용 조건이 불분명한 에셋은 포함하지 않았습니다.
게임 코드의 라이선스는 아직 지정하지 않았습니다.
