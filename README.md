# 만나요 (Mannayo) — 전국 30초 모임 일정 & 메뉴 조율

앱 설치와 회원가입 없이 링크 하나로 모임 시간과 메뉴 교집합을 30초 만에 조율하고, 전국 17개 시·도(모든 시·군·구) 기준 주변 맛집 추천 및 제휴 예약·쿠폰 발급까지 지원하는 웹 애플리케이션입니다.

## 주요 기능

- **회원가입 없는 30초 방 만들기**: 모임명, 전국 17개 시·도 및 모든 시·군·구 지역 선택/검색, 후보 날짜·시간대, 메뉴 카테고리를 골라 공유 링크를 생성합니다.
- **링크 기반 일정·메뉴 입력**: 참여자가 닉네임과 가능한 시간대, 선호 메뉴를 탭하면 실시간으로 반영됩니다.
- **자동 교집합 히트맵 & 메뉴 분석**: 전원 일치 시간대와 최다 득표 메뉴를 계산하고, 시간대별 참여 가능 인원을 히트맵으로 한눈에 보여줍니다.
- **지역별 맛집 추천 & 제휴 예약/쿠폰**: 조율된 지역·메뉴에 맞는 맛집 추천, 간편 제휴 예약 모달, 제휴 쿠폰 발급을 제공합니다.
- **내 일정 & 캘린더(.ics) 내보내기**: 확정한 모임을 저장하고 `.ics` 캘린더 파일로 다운로드할 수 있습니다.
- **풀스택 + GitHub Pages 동시 지원**: 로컬/서버 실행 시 Express API(`server.ts`)에 저장되며, 정적 호스팅(GitHub Pages) 환경에서는 브라우저 로컬 저장소 및 URL 해시 공유로 자동 전환됩니다.

---

## 로컬 실행 방법

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:3000`으로 접속합니다.

프로덕션 빌드 및 서버 실행:

```bash
npm run build
npm start
```

---

## GitHub 업로드 및 GitHub Pages 배포 방법

1. GitHub에서 새 저장소(예: `mannayo`)를 생성합니다.
2. 프로젝트 폴더에서 아래 명령어를 실행해 코드를 푸시합니다.

```bash
git init
git add .
git commit -m "feat: 만나요 전국구 모임 조율 서비스 구현"
git branch -M main
git remote add origin https://github.com/<본인아이디>/mannayo.git
git push -u origin main
```

3. **GitHub Pages 자동 배포 설정**:
   - GitHub 저장소의 **Settings → Pages**로 이동합니다.
   - **Build and deployment → Source**를 **GitHub Actions**로 선택합니다.
   - `.github/workflows/deploy.yml`이 자동으로 실행되어 `https://<본인아이디>.github.io/mannayo/` 주소로 배포됩니다.
