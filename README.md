# 렌즈 (Lens)

하나의 작업을 한 번만 적고, 직군(렌즈)을 칩으로 갈아끼우며 상대 직군의 언어로 옮겨주는 프로토타입입니다.
크로스펑셔널 스쿼드에서 "같은 작업을 직군마다 다시 설명해야 하는" 마찰을 줄이는 인터랙션 구조를 보여줍니다.

기본 렌즈는 디자이너·프론트엔드·백엔드·PM·QA·마케터이며, `+ 직군`으로 추가하거나 각 렌즈의 ✏️ 안에서 삭제할 수 있습니다.

> **데모(목업) 버전입니다.** 실제 LLM API를 호출하지 않고, 직군별로 미리 작성한 예시 응답을 보여줍니다.
> 따라서 **배포·사용에 요금이 발생하지 않습니다.** 인터랙션 흐름은 실제 작동 버전과 동일합니다.

---

## 로컬에서 실행하기

```bash
npm install
npm run dev
```

터미널에 표시되는 주소(보통 http://localhost:5173)를 브라우저에서 엽니다.

프로덕션 빌드 확인:

```bash
npm run build
npm run preview
```

---

## GitHub + Vercel로 배포하기

### 1) GitHub에 올리기

GitHub에서 새 저장소(repository)를 하나 만든 뒤, 이 폴더에서:

```bash
git init
git add .
git commit -m "lens prototype (demo)"
git branch -M main
git remote add origin https://github.com/<your-id>/<your-repo>.git
git push -u origin main
```

`<your-id>`와 `<your-repo>`는 본인 것으로 바꿔주세요.

### 2) Vercel에 연결하기

1. https://vercel.com 에 GitHub 계정으로 로그인합니다.
2. **Add New… → Project** 를 누릅니다.
3. 방금 올린 저장소를 **Import** 합니다.
4. Vercel이 Vite 프로젝트를 자동 인식합니다. 설정은 기본값 그대로 두면 됩니다.
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. **Deploy** 를 누릅니다. 1~2분 뒤 `https://<프로젝트이름>.vercel.app` 주소가 발급됩니다.

이후 GitHub `main` 브랜치에 push할 때마다 Vercel이 자동으로 다시 배포합니다.

### (선택) 링크를 비공개로 두기

Vercel 프로젝트 → **Settings → Deployment Protection** 에서 비밀번호 보호나 Vercel 계정 인증을 켜면, 링크를 아는 사람만 접근하도록 제한할 수 있습니다. 데모 버전은 요금 위험이 없어 공개해도 무방하지만, 비공개가 필요하면 이 옵션을 쓰세요.

---

## 나중에 실제 LLM 변환을 붙이고 싶다면

`src/App.jsx` 안의 `translate()` 함수가 변환을 담당합니다.
지금은 목업 데이터를 반환하지만, 이 함수만 서버(예: Vercel Serverless Function)를 거쳐 LLM API를 호출하도록 교체하면 실제 작동 버전이 됩니다.
이 경우 API 키는 **절대 프론트엔드에 두지 말고** 서버 함수의 환경변수로만 관리해야 하며, 호출량에 따라 요금이 발생합니다.

---

## 기술 스택

- React 18 + Vite
- lucide-react (아이콘)
- Pretendard (웹폰트, CDN)
