# CrowdCrush Web

인파 위기 대처 VR 훈련 결과를 확인하는 웹 프론트엔드입니다.

## 실행 환경

- Node.js 20 이상, npm
- React 18, TypeScript, Vite, Tailwind CSS (전체 목록은 `package.json`)

## 실행 방법

```bash
npm ci
npm run dev
```

http://localhost:3000 에서 확인합니다. `VITE_API_URL`을 설정하지 않으면 데모 데이터로 동작합니다.
데모 대시보드는 `/dashboard?code=4829`로 열 수 있습니다.

| 명령어 | 설명 |
| --- | --- |
| `npm run build` | 타입 검사 후 `dist/`에 빌드 |
| `npm run lint` | 정적 검사 |
| `npm run typecheck` | 타입 검사 |

## 환경 변수

`.env.example`을 `.env`로 복사해 설정합니다.

| 변수 | 설명 |
| --- | --- |
| `VITE_API_URL` | 백엔드 API 주소. `/web/v1` 없이 입력합니다 (예: `https://api.cloudxr.dev`) |
| `VITE_OIDC_AUTHORITY` | OpenID Connect 발급자 주소 |
| `VITE_OIDC_CLIENT_ID` | SPA 클라이언트 ID |
| `VITE_OIDC_SCOPE` | 요청 범위. API 호출용 범위를 함께 적습니다 |
| `VITE_OIDC_ROLES_CLAIM` | 액세스 토큰의 역할 클레임 이름 (기본 `roles`) |
| `VITE_OIDC_ADMIN_ROLE` | 관리자 역할 값 (기본 `admin`) |

## 인증

OpenID Connect의 Authorization Code + PKCE 방식을 사용합니다. 엔드포인트는 발급자의
`/.well-known/openid-configuration`에서 읽으므로 특정 업체의 SDK나 전용 경로에 의존하지 않습니다.

Microsoft Entra External ID를 사용할 때의 설정 예시입니다.

```
VITE_OIDC_AUTHORITY=https://<테넌트>.ciamlogin.com/<테넌트 ID>/v2.0
VITE_OIDC_CLIENT_ID=<SPA 앱 클라이언트 ID>
VITE_OIDC_SCOPE=openid email profile api://<API 앱 클라이언트 ID>/access_as_user
```

- 리디렉션 URI: `<웹 주소>/auth/callback`
- 로그아웃 후 URI: `<웹 주소>/`
- Google 로그인은 인증 서버에서 ID 공급자로 설정합니다.

## Azure 배포

Azure Static Web Apps에 배포합니다.

- `public/staticwebapp.config.json`: SPA 경로 처리, 보안 헤더, 캐시 정책
- 저장소 루트의 `.github/workflows/web-deploy.yml`: `main`에 웹 변경이 푸시되면 빌드 후 배포
- `VITE_API_URL`, `VITE_OIDC_AUTHORITY`, `VITE_OIDC_CLIENT_ID`가 없으면 배포가 중단됩니다.
- GitHub `production` 환경의 변수에 위 `VITE_*` 값을, 시크릿에 `AZURE_STATIC_WEB_APPS_API_TOKEN`을 등록합니다.

API나 인증 서버 주소가 바뀌면 `staticwebapp.config.json`의 `Content-Security-Policy`에 있는 `connect-src`도 함께 고칩니다.
