# 나의 일기장
AI활용웹실습 기말고사 프로젝트. Express + MongoDB + HTML/CSS/JavaScript, Vercel 배포용.

## 실행
1. Node.js 22 설치 후 VS Code에서 이 폴더를 엽니다.
2. `npm install`
3. `.env.example`을 복사하여 `.env`로 만들고, `MONGODB_URI=` 뒤에 MongoDB Atlas 접속 문자열을 입력합니다. 실제 값은 GitHub에 올리지 않습니다.
4. `npm start` 후 http://localhost:3000 접속.

## 배포
- MongoDB Atlas 무료 클러스터 및 `diary` DB에 readWrite 권한이 있는 DB 계정 생성. Atlas IP Access List에 접속 서버의 IP를 허용합니다. Vercel의 동적 IP를 사용하는 수업용 데모라면 0.0.0.0/0을 사용할 수 있지만 모든 IP에서 접속 시도를 허용하므로 전용 계정과 강한 비밀번호를 사용하고 시험 후 제한하세요.
- GitHub에 새 Public 저장소 생성 후 소스 업로드. `.env`, `node_modules` 제외. `.env.example`은 값이 비어 있습니다.
- Vercel에서 Add New → Project → GitHub 저장소 Import → Framework Preset Express(자동 감지) → Environment Variables에 `MONGODB_URI` 추가 → Deploy. 환경 변수 변경 후 Redeploy.
- 배포된 도메인에서 CRUD 및 새로고침 후 저장 상태를 검증하세요.

## 파일 구조
- `app.js`: Express 앱, REST API, 입력 검증, 오류 처리.
- `db.js`: MongoClient 연결 재사용, diary DB의 entries 컬렉션 반환.
- `public/index.html`: 작성/수정 폼과 목록.
- `public/style.css`: 화면 디자인.
- `public/script.js`: fetch 요청, 목록 렌더링, 폼 상태 관리.
- `package.json`: 의존성과 실행 명령.
- `.gitignore`: 비밀값과 설치 파일 제외.

## CRUD
| 기능 | HTTP | URL | MongoDB |
|---|---|---|---|
| 작성 | POST | /api/diaries | insertOne |
| 목록 | GET | /api/diaries | find, sort |
| 수정 | PUT | /api/diaries/:id | updateOne, $set |
| 삭제 | DELETE | /api/diaries/:id | deleteOne |

DB 문서: `_id`, `title`, `content`, `createdAt`, `updatedAt`. 생성/수정/삭제 이후 GET 요청으로 목록을 갱신합니다. MongoDB 접속 정보는 서버 환경 변수로만 사용합니다.

## 시험 전 확인
- 일기 작성 → 새로고침 → 수정 → 새로고침 → 삭제 → 새로고침.
- 빈 제목/내용은 저장되지 않는지 확인.
- GitHub 저장소가 Public인지, .env가 없는지 확인.
- Vercel 도메인이 로그인 없이 열리는지 확인.

이 프로젝트는 별도의 로그인 기능을 요구하지 않는 수업용 공개 데모입니다. 누구나 일기를 조회/수정/삭제할 수 있으므로 개인정보를 입력하지 마세요.
