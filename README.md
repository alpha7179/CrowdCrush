<div align="center">

# CrowdCrush

![CrowdCrush 표지](.Images/01-cover.png)

**인파 위기 대처 VR 훈련 결과 분석·피드백 클라우드 플랫폼**

Azure Serverless · React 18 · TypeScript · Python 3.12 · Cosmos DB · Blob Storage · Entra External ID

🔗 **웹 바로가기: [crowdcrush.cloudxr.dev](https://crowdcrush.cloudxr.dev/)**

</div>

---

## 목차

1. [프로젝트 개요](#프로젝트-개요)
2. [개발 배경과 목적](#개발-배경과-목적)
3. [VR 훈련 시나리오](#vr-훈련-시나리오)
4. [서비스 개요와 주요 사용자](#서비스-개요와-주요-사용자)
5. [주요 기능](#주요-기능)
6. [화면 미리보기](#화면-미리보기)
7. [시스템 아키텍처](#시스템-아키텍처)
8. [데이터 흐름](#데이터-흐름)
9. [데이터 설계와 보안](#데이터-설계와-보안)
10. [API 명세](#api-명세)
11. [활용 기술과 Azure 리소스](#활용-기술과-azure-리소스)
12. [실행과 개발](#실행과-개발)
13. [개발 일정](#개발-일정)
14. [알려진 한계](#알려진-한계)

---

## 프로젝트 개요

**CrowdCrush**는 고밀집 인파 상황에서의 압사·질식 사고에 대비하는 **VR(Unity) 안전 훈련 콘텐츠**와, 훈련 종료 후 생성되는 **행동 로그를 클라우드에서 분석·피드백하는 Azure 기반 웹 플랫폼**입니다.

VR 기기에서 훈련을 마치면 서버가 단계별 시도 횟수·소요 시간·실수·위험 구역 진입 로그를 수신해 점수·별점·비교 통계를 계산하고, **4자리 접근 코드**와 **세션 ID**(예: `KWQP4829`)를 발급합니다. 참여자는 웹에서 코드를 입력해 결과를 즉시 확인하거나, **Google 계정**으로 로그인해 누적 훈련 기록과 추이를 관리할 수 있습니다.

### 한눈에 보기

| 항목 | 내용 |
| :--- | :--- |
| **프로젝트명** | CrowdCrush (VR 훈련 결과 분석·피드백 클라우드 플랫폼) |
| **수행 형태** | 클라우드응용SW개발 개인 프로젝트 (아주대학교) |
| **VR 클라이언트** | Unity (C#) — 도심 축제 거리, 지하철역 2종 시나리오 |
| **웹 프론트엔드** | React 18 + TypeScript + Vite + Tailwind CSS (**Azure Static Web Apps**) |
| **백엔드 API** | Python 3.12 (**Azure Functions** HTTP · Timer 트리거) |
| **데이터베이스** | **Azure Cosmos DB for NoSQL** (컨테이너 6개, TTL, 연속 백업) |
| **원본 로그 저장** | **Azure Blob Storage** (원본 행동 로그 JSON 아카이브) |
| **인증 · 권한** | **Microsoft Entra External ID** + Google 로그인 전용, 앱 역할 `admin` |
| **비밀 · 보안** | **Azure Key Vault** + Managed Identity + RBAC |
| **AI · 음성** | 외부 LLM AI 게이트웨이(Mindlogic `chat` · `stt`) |
| **운영 · 배포** | **Application Insights** · Log Analytics, **GitHub Actions (OIDC)** |

### 프로젝트의 특징

- **훈련에서 환류까지 이어지는 구조.** 일회성 VR 체험에 그치지 않고 행동 로그 저장, 점수화, 참여자 비교 통계, 한국어·영어 AI 피드백을 웹으로 제공합니다.
- **서버리스 중심의 비용 효율 아키텍처.** Azure Static Web Apps(Free)와 Azure Functions(HTTP · Timer), Cosmos DB, Blob Storage를 결합해 유휴 비용을 최소화합니다.
- **키 없는 보안 설계.** Managed Identity와 RBAC, Key Vault 참조, GitHub Actions OIDC를 사용해 코드와 저장소에 장기 자격 증명이나 API 키를 두지 않습니다.

---

## 개발 배경과 목적

### 개발 배경

![개발 배경](.Images/02-background.png)

2022년 이태원 참사처럼 고밀집 인파 상황에서는 압사·질식 사고가 발생할 수 있지만, 이론 중심의 안전 교육만으로는 실제 상황의 압박감 속에서 올바르게 대처하기 어렵습니다. 이를 보완하기 위해 Unity 기반 VR 훈련 콘텐츠 **CrowdCrush**를 개발했으나, 훈련이 끝난 뒤 생성되는 행동 로그를 저장·분석해 사용자에게 돌려주는 서버와 웹이 없으면 일회성 체험에 그치고 반복 학습으로 이어지기 어렵습니다.

### 개발 목적

![개발 목적](.Images/03-purpose.png)

| 번호 | 목표 | 내용 | 대응 Azure 서비스 |
| :---: | :--- | :--- | :--- |
| **01** | **안전한 저장** | VR 훈련의 행동 로그와 원본 JSON을 클라우드에 안전하게 저장 | Cosmos DB · Blob Storage |
| **02** | **결과 · 피드백 제공** | 점수·별점·비교 통계와 AI 생성 강점/개선점 피드백을 웹에서 확인 | Functions · 외부 AI API |
| **03** | **간편한 접근** | 비회원은 4자리 접근 코드로 즉시 조회, 회원은 Google 로그인으로 누적 기록 확인 | Static Web Apps · Entra External ID |
| **04** | **운영 관리** | 운영자가 세션을 검색하고 지표 분포·감사 로그를 확인할 수 있는 관리 기능 제공 | Functions (HTTP · Timer) |
| **05** | **클라우드 기술 통합** | 데이터베이스·Python·웹 호스팅에 서버리스·Blob·외부 AI API를 하나의 서비스로 통합 | Azure 서비스 전체 |

---

## VR 훈련 시나리오

CrowdCrush VR 훈련은 인파 밀집 위험이 높은 **도심 축제 거리(STAGE 01)**와 **지하철역(STAGE 02)** 두 가지 시나리오로 구성됩니다. 각 단계에서의 행동(자세 유지, 대각선 이동, 구조물 확보, 위험 구역 회피, 구조 신고 등)은 행동 로그로 수집되어 훈련 종료 시 Azure 백엔드로 전송됩니다.

| STAGE 01. 도심 축제 거리 (Street) | STAGE 02. 지하철역 (Subway) |
| :---: | :---: |
| ![STAGE 01 도심 축제 거리](.Images/vr-stage-01-street.png) | ![STAGE 02 지하철역](.Images/vr-stage-02-subway.png) |
| 좁은 골목과 상점가에 밀집한 인파 속에서 ABC 보호 자세, 대각선 이동, 기둥 잡기, 구조물 오르기를 통해 탈출합니다. | 혼잡한 지하철 승강장·계단·개찰구 구간에서 흐름 이동, 넘어진 후 보호 자세, 개찰구 통과, 음성 구조 신고를 훈련합니다. |

| STAGE 01 훈련 흐름도 | STAGE 02 훈련 흐름도 |
| :---: | :---: |
| ![도심 축제 거리 흐름도](.Images/flow-street.png) | ![지하철역 흐름도](.Images/flow-subway.png) |

---

## 서비스 개요와 주요 사용자

### 서비스 개요

![서비스 개요](.Images/04-overview.png)

1. **STEP 01 · 행동 로그 제출**: VR 훈련이 끝나면 Unity 앱이 단계별 시도 횟수·소요 시간·실수·이벤트 로그를 Azure 백엔드로 제출합니다.
2. **STEP 02 · 접근 코드 · 세션 ID 발급**: 서버가 비교 통계와 점수를 계산해 Cosmos DB와 Blob Storage에 저장하고, 4자리 접근 코드와 세션 ID(영문 4자 + 숫자 4자, 예: `KWQP4829`)를 반환합니다.
3. **STEP 03 · 결과 확인**: 웹에서 코드를 입력해 점수·별점·비교 통계·AI 피드백을 조회하거나, Google 계정으로 로그인해 내 기록에 연결합니다.

### 주요 사용자와 접근 수준

![주요 사용자](.Images/05-users.png)

| 접근 수준 | 사용자 유형 | 인증 방식 | 주요 사용 시나리오 |
| :---: | :--- | :--- | :--- |
| **LEVEL 01** | **비회원 훈련 참여자** | 4자리 접근 코드 (유효기간 14일, 실패 5회 시 15분 잠금) | 별도 가입·로그인 없이 VR 훈련 직후 결과 리포트 1회 조회 |
| **LEVEL 02** | **회원 훈련 참여자** | Google 계정 로그인 (Entra External ID, 최초 로그인 시 자동 가입) | 코드를 계정에 연결해 누적 기록·점수 추이·맵별 통계 확인 |
| **LEVEL 03** | **운영자 (관리자)** | Entra External ID 앱 역할 `admin` | 세션 검색, 계정 목록 조회, 세션↔계정 연결·해제, 지표 분포 통계 확인 (감사 로그 자동 기록) |

---

## 주요 기능

![주요 기능](.Images/06-features.png)

기능은 핵심 구현 범위(**Core 7종**)와 확장 기능(**Expansion 2종**)으로 나누어 설계했습니다.

| 구분 | 기능 | 설명 | 연계 서비스 |
| :---: | :--- | :--- | :--- |
| **Core** | **세션 제출** | 행동 로그 수신 → 접근 코드·세션 ID 발급 → 비교 수치·점수 계산 후 저장. 동일 UUID 재제출은 멱등 처리, 처리 중이면 `409` 응답 | Functions · Cosmos DB |
| **Core** | **접근 코드 조회** | 4자리 코드로 결과 조회. 코드·IP별 실패 5회 시 15분 잠금, 최소 응답 시간 0.3초로 무차별 대입 방어, 유효기간 14일 | Functions · Cosmos DB |
| **Core** | **AI 피드백** | 행동 로그를 외부 LLM AI API로 전달해 한국어·영어 강점/개선점(각 2개)을 한 번에 생성·검증·저장 | Functions · LLM AI API |
| **Core** | **음성 변환 (STT)** | VR 훈련 중 녹음한 구조 신고 음성을 텍스트로 변환하는 프록시 제공 | Functions · LLM AI API |
| **Core** | **일별 집계** | Timer 트리거가 매일 자동으로 세션을 집계해 지표 통계 컨테이너에 저장 | Functions (Timer) · Cosmos DB |
| **Core** | **원본 로그 보관** | 제출된 행동 로그 원본 JSON을 `raw-logs/yyyy/mm/dd/<sessionId>.json` 경로에 보관 (감사·재계산용) | Blob Storage |
| **Core** | **관리자 화면** | 세션 검색(세션 ID·코드·기기), 계정 목록, 세션 연결·해제, 지표 분포 히스토그램, 감사 로그 제공 | Static Web Apps · Functions |
| **Expansion** | **내 기록** | 계정에 연결된 세션 목록·상세, 요약(세션 수·최고 별·평균 점수·최근 추이), 맵별 통계 확인 | Static Web Apps · Functions |
| **Expansion** | **Google 로그인** | 이메일·비밀번호 가입 없이 Google 계정만으로 로그인 (Authorization Code + PKCE) | Entra External ID |

---

## 화면 미리보기

아래 화면은 백엔드 없이 **데모 모드(더미 데이터)** 로 실행해 캡처했습니다. 점수·통계·이메일은 모두 실제 값이 아닙니다.

### 홈

![CrowdCrush 소개 화면](.Images/01-home.png)

### 접근 코드 조회

![코드 조회 화면](.Images/02-code-lookup.png)

### 세션 종합 평가

점수, 별점, 주요 수치, AI가 생성한 강점·개선점을 보여줍니다.

![세션 종합 평가](.Images/03-dashboard-summary.png)

### 행동 지표 비교

내 기록을 전체 참여자 평균과 비교합니다.

![행동 지표 비교](.Images/04-dashboard-metrics.png)

### 단계별 타임라인

![단계별 타임라인](.Images/05-dashboard-timeline.png)

### 누적 기록

![누적 기록](.Images/06-dashboard-history.png)

### 전체 참여자 통계

![전체 참여자 통계](.Images/07-dashboard-stats.png)

### 관리자: 세션 연결 관리

![관리자 화면](.Images/08-admin.png)

---

## 시스템 아키텍처

![시스템 아키텍처](.Images/08-architecture.png)

- **프론트엔드 (`Azure Static Web Apps`)**: React SPA 정적 파일 호스팅, `staticwebapp.config.json` 기반 SPA 경로 폴백(`/index.html`), CSP·HSTS 보안 헤더, 사용자 지정 도메인(`crowdcrush.cloudxr.dev`)과 관리형 인증서를 제공합니다.
- **서버리스 백엔드 (`Azure Functions · Python 3.12`)**: `routePrefix: ""` 설정으로 API 경로(`/sessions`, `/web/v1/...`)를 유지하는 HTTP 트리거와 매일 이용 통계를 집계하는 Timer 트리거로 구성합니다.
- **데이터 · 보안 (`Cosmos DB · Blob Storage · Key Vault`)**: 서비스 핵심 데이터는 Cosmos DB 6개 컨테이너에, 원본 로그는 Blob Storage에 보관합니다. API 키와 앱 공유 비밀값은 Key Vault 참조로만 주입하며, Cosmos DB에는 연결 문자열 없이 **Managed Identity + RBAC**로 접근합니다.
- **인증 (`Microsoft Entra External ID`)**: Google을 ID 공급자로 연동한 Google 전용 로그인을 구성하며, 액세스 토큰의 `oid`를 `accountId`로, 앱 역할 `admin`을 관리자 권한 판정 기준으로 사용합니다.
- **관측 · 배포 (`Application Insights · GitHub Actions`)**: 요청·오류·지연 추적과 Cost Management 예산 알림(50/80/100%)을 연동하고, GitHub Actions OIDC로 웹과 API를 자동 배포합니다.

---

## 데이터 흐름

![데이터 흐름](.Images/09-data-flow.png)

| 번호 | 흐름 | 요청 경로 | 처리 순서 |
| :---: | :--- | :--- | :--- |
| **01** | **세션 제출** | `Unity → POST /sessions` | `x-app-secret`을 Key Vault 값과 비교 → 점수·비교 수치 계산 → Cosmos DB 저장 및 Blob 원본 보관 → 세션 ID·접근 코드 반환 |
| **02** | **AI 피드백** | `Unity → POST /chat` | 외부 AI(Mindlogic) 호출 → `feedback: {ko, en}` 형식 검증 → UUID 대응표로 매칭된 세션 문서에 저장 |
| **03** | **비회원 조회** | `웹 → POST /web/v1/codes/lookup` | Cosmos DB `AccessCodes` 확인(잠금·만료 검사) → 비공개 필드를 제외한 세션 결과 반환 |
| **04** | **회원 조회** | `웹 → /web/v1/me/*` | Entra External ID(Google) 액세스 토큰 검증(JWKS) → `AccessLinks` 파티션 쿼리로 본인 세션만 조회 |
| **05** | **관리자** | `웹 → /web/v1/admin/*` | 토큰 `roles` 클레임의 `admin` 확인 → 세션/계정/통계 처리 후 모든 조회·변경을 `AuditLogs`에 기록 |
| **06** | **일별 집계** | `Timer 트리거 (매일)` | 하루 단위 세션을 집계해 `BehaviorAggregateStats`에 저장 → 웹·관리자 화면 통계로 표시 |

---

## 데이터 설계와 보안

### Cosmos DB 컨테이너 설계 (6개)

| 컨테이너 | 파티션 키 | 문서 `id` | 저장 내용 | 비고 |
| :--- | :--- | :--- | :--- | :--- |
| `BehaviorSessions` | `/sessionId` | `sessionId` | 지표·단계·이벤트·점수·AI 피드백(`ko`/`en`) | 연속 백업 (7일 PITR) |
| `BehaviorAggregateStats` | `/metricKey` | `metricKey` | 맵별 지표 평균·표준편차·표본 수 | 1시간 캐시 병행 |
| `AccessCodes` | `/codeKey` | `codeKey` | 4자리 접근 코드, 실패 잠금 카운터, 멱등 대응표(`idem#<UUID>`), 처리율 제한(`rl#...`) | TTL 활성화 |
| `AccessLinks` | `/accountId` | `sessionId` | 계정(`oid`)↔세션 연결 | 계정별 단일 파티션 쿼리 |
| `AuditLogs` | `/adminId` | `<시각>-<uuid>` | 관리자 조회·변경 감사 기록 | 연속 백업 (7일 PITR) |
| `Users` | `/accountId` | `accountId` | 로그인 사용자 프로필(이메일·이름·최근 로그인) | 관리자 계정 목록·검색용 |

<details>
<summary>데이터 일관성·동시성 공용 규칙 (4대 헬퍼)</summary>

- **중복 방지 (`create_if_absent`)**: `create_item` 호출 시 `409 Conflict`를 잡아 접근 코드 충돌과 동일 UUID 재제출(`idem#<UUID>`)을 안전하게 분기합니다.
- **원자적 카운터 (`patch_incr`)**: 접근 코드 실패 잠금, 처리율 제한, 통계 누적은 서버 측 Patch `incr` 연산으로 원자적으로 증가시킵니다.
- **동시성 선점 (`claim_with_etag`)**: 제출 처리 중 상태는 ETag(`if_match`) 조건으로 선점하며, `412` 충돌 시 `409 in_progress`를 반환합니다(120초 경과 시 만료 처리).
- **만료 판정 (`is_expired`)**: Cosmos TTL은 자동 삭제 보조값으로만 사용하고, 조회 시마다 문서의 절대 시각 `expiresAt`을 코드에서 직접 비교합니다.

</details>

### 보안 · 운영 정책

| 영역 | 설계 내용 |
| :--- | :--- |
| **비밀 관리** | Key Vault 시크릿(`mindlogic-api-key`, `app-shared-secret`)을 App Setting Key Vault 참조로만 주입 |
| **서비스 간 인증** | Function App 시스템 할당 Managed Identity + Cosmos DB 데이터 평면 RBAC (`Built-in Data Contributor`) |
| **인증 · 토큰** | Google 로그인 전용(Auth Code + PKCE), 액세스 토큰은 메모리 보관, Functions에서 `iss`·`aud`·JWKS 서명·만료 검증 |
| **남용 방어** | 코드 내 처리율 제한(일반 `3/6`, 웹 읽기 `10/20`, 초과 시 `429`), 코드 5회 실패 시 900초 잠금, 최소 응답 지연 0.3초, 기기별 일일 상한 |
| **웹 보안** | Static Web Apps `globalHeaders`에 CSP(`*.ciamlogin.com` 및 API 도메인 허용)·HSTS 설정, 허용 출처 한정 CORS |
| **모니터링 · 비용** | Application Insights(5xx·429·로그인 실패 경고), Log Analytics 보존 30일, Cost Management 예산 알림(50/80/100%) |

---

## API 명세

총 **17개 비즈니스 라우트 + 상태 확인(`/health`)**로 구성됩니다.

| 구분 | 메서드 · 경로 | 인증 | 설명 |
| :---: | :--- | :--- | :--- |
| 공통 | `GET /health` | 공개 | 서버 상태 확인 |
| VR 앱 | `POST /sessions` | `x-app-secret` | 행동 로그 제출, 세션 ID·접근 코드 발급 |
| VR 앱 | `POST /chat` | `x-app-secret` | AI 피드백 생성 및 세션 저장 |
| VR 앱 | `POST /stt`, `GET /stt` | `x-app-secret` | 음성 변환(STT) 요청 및 결과 조회 |
| 공개 | `POST /web/v1/codes/lookup` | 공개 | 4자리 접근 코드로 결과 조회 |
| 회원 | `GET /web/v1/stats/{mapId}` | Bearer 토큰 | 맵별 지표 비교 통계 조회 |
| 회원 | `GET /web/v1/me/sessions` | Bearer 토큰 | 내 계정에 연결된 세션 목록 |
| 회원 | `GET /web/v1/me/sessions/{sessionId}` | Bearer 토큰 | 내 세션 상세 조회 |
| 회원 | `GET /web/v1/me/summary` | Bearer 토큰 | 대시보드 요약(세션 수·최고 별·평균 점수·추이) |
| 회원 | `POST /web/v1/me/link`, `DELETE /web/v1/me/link` | Bearer 토큰 | 접근 코드를 내 계정에 연결·해제 |
| 관리자 | `GET /web/v1/admin/sessions`, `GET /web/v1/admin/sessions/{sessionId}` | Bearer (`admin`) | 전체 세션 검색 및 상세 조회 |
| 관리자 | `GET /web/v1/admin/accounts`, `GET /web/v1/admin/accounts/{accountId}/sessions` | Bearer (`admin`) | 사용자 계정 목록 및 계정별 세션 조회 |
| 관리자 | `GET /web/v1/admin/stats/{mapId}` | Bearer (`admin`) | 맵별 지표 분포 히스토그램 |
| 관리자 | `POST /web/v1/admin/sessions/{sessionId}/link`, `DELETE ...` | Bearer (`admin`) | 관리자 권한 세션↔계정 연결·해제 |

---

## 활용 기술과 Azure 리소스

![활용 기술](.Images/07-tech-stack.png)

### 배포 리소스 구성 (`rg-crowdcrush-prod`, Korea Central)

| 리소스 | 이름 예시 | 역할 |
| :--- | :--- | :--- |
| **Azure Static Web Apps** | `swa-crowdcrush-web` | React SPA 웹 호스팅, SPA 폴백, 보안 헤더, 관리형 인증서 |
| **Azure Functions + Storage** | `func-crowdcrush-api` | Python 3.12 HTTP API 및 일별 집계 Timer 트리거 |
| **Azure Cosmos DB for NoSQL** | `cosmos-crowdcrush` | 6개 컨테이너 저장소 (Free tier 공유 400 RU/s, 연속 백업) |
| **Azure Blob Storage** | `stcrowdcrushlogs` | 제출된 원본 행동 로그 JSON 아카이브 |
| **Azure Key Vault** | `kv-crowdcrush` | AI API 키 및 앱 공유 비밀값 안전 보관 |
| **Entra External ID** | `crowdcrush` | Google 로그인 연동 및 SPA/API 앱 등록, `admin` 앱 역할 |
| **Application Insights + Log Analytics** | `appi-crowdcrush` | 요청·오류·지연 모니터링 및 경고 규칙 |
