# 나비 (Nabi) - 마음을 나누는 힐링 커뮤니티

꽉 쥐고 있던 마음의 짐, 먼 구름 너머로 보내줄 시간.
고민과 걱정을 포스트잇에 적어 하늘로 날려보내고, 서로에게 위로를 전하는 익명 힐링 커뮤니티입니다.

## 배포 URL

- **메인**: https://postit-nabi.web.app
- **관리자 대시보드**: https://postit-nabi.web.app/?admin=true

## 주요 기능

### 1. 포스트잇 작성
- 고민이나 걱정을 포스트잇에 작성 (최대 200자)
- 5가지 색상 선택 가능 (노랑, 핑크, 하늘, 민트, 보라)
- **닉네임 설정**: 커스텀 닉네임 입력 또는 자동 랜덤 닉네임
- 작성한 포스트잇은 하늘로 날아가는 애니메이션과 함께 게시

### 2. 검색 기능
- **검색 타입 선택**:
  - **전체**: 포스트잇 내용과 닉네임 모두 검색
  - **내용**: 포스트잇 내용만 검색
  - **닉네임**: 닉네임만 검색
- 실시간 검색 결과 필터링

### 3. 소통 기능
- **좋아요**: 공감하는 포스트잇에 하트 표시
- **댓글**: 따뜻한 위로의 댓글 남기기
- localStorage를 통한 중복 좋아요 방지

### 4. 신고 기능
- 부적절한 포스트잇 신고
- localStorage를 통한 중복 신고 방지
- 신고 횟수가 누적되면 관리자 대시보드에 표시

### 5. 관리자 대시보드
- 비밀번호 인증 (환경 변수로 설정 가능)
- 신고된 포스트잇 관리
  - 최소 신고 횟수로 필터링 (1회, 3회, 5회, 10회 이상)
  - 부적절한 포스트잇 삭제
  - 신고 무시 (신고 카운트 리셋)
- 실시간 통계 확인

### 6. 기타 기능
- 무한 스크롤: 자동으로 더 많은 포스트잇 로드
- 다국어 지원: 한국어/영어
- 반응형 디자인: 모바일, 태블릿, 데스크톱 지원
- SEO 최적화

## 기술 스택

### Frontend
- **React 18.3** - UI 프레임워크
- **TypeScript 5.6** - 타입 안정성
- **Vite 6.0** - 빌드 도구 및 개발 서버
- **Framer Motion** - 애니메이션
- **CSS3** - 스타일링

### Backend & Database
- **Firebase Firestore** - 실시간 NoSQL 데이터베이스
- **Firebase Hosting** - 정적 사이트 호스팅
- **Firestore Security Rules** - 서버 사이드 보안 규칙

### 개발 도구
- **ESLint** - 코드 품질 관리
- **Firebase CLI** - Firebase 배포 도구

## 프로젝트 구조

```
postit/
├── src/
│   ├── components/          # React 컴포넌트
│   │   ├── Admin.tsx        # 관리자 대시보드
│   │   ├── Home.tsx         # 홈 화면
│   │   ├── Sky.tsx          # 포스트잇 하늘 화면
│   │   ├── PostitForm.tsx   # 포스트잇 작성 폼
│   │   ├── PostitModal.tsx  # 포스트잇 상세 모달
│   │   ├── SearchBar.tsx    # 검색 바
│   │   ├── Loading.tsx      # 로딩 화면
│   │   └── SEO.tsx          # SEO 메타 태그
│   ├── contexts/            # React Context
│   │   └── ToastContext.tsx # 토스트 알림 컨텍스트
│   ├── hooks/               # Custom Hooks
│   │   └── useTranslation.ts # 다국어 훅
│   ├── locales/             # 다국어 번역
│   │   └── translations.ts
│   ├── services/            # 외부 서비스
│   │   └── firestore.ts     # Firestore CRUD 함수
│   ├── types/               # TypeScript 타입 정의
│   │   └── index.ts
│   ├── utils/               # 유틸리티 함수
│   │   └── nickname.ts      # 랜덤 닉네임 생성
│   ├── firebase.ts          # Firebase 초기화
│   ├── App.tsx              # 메인 앱 컴포넌트
│   └── main.tsx             # 진입점
├── firestore.rules          # Firestore 보안 규칙
├── firestore.indexes.json   # Firestore 인덱스 설정
├── firebase.json            # Firebase 호스팅 설정
└── .env                     # 환경 변수
```

## 설치 및 실행

### 1. 저장소 클론 및 의존성 설치

```bash
# 의존성 설치
npm install
```

### 2. 환경 변수 설정

`.env` 파일을 생성하고 Firebase 설정을 추가하세요:

```env
# Firebase 설정
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# 관리자 비밀번호 (배포 전에 변경하세요!)
VITE_ADMIN_PASSWORD=admin1234
```

### 3. 개발 서버 실행

```bash
npm run dev
```

개발 서버가 실행되면 브라우저에서 `http://localhost:5173`로 접속하세요.

### 4. 프로덕션 빌드

```bash
npm run build
```

빌드된 파일은 `dist/` 디렉토리에 생성됩니다.

## Firebase 설정

### 1. Firebase 프로젝트 생성

1. [Firebase Console](https://console.firebase.google.com/)에서 새 프로젝트 생성
2. Firestore Database 활성화
3. 웹 앱 추가 후 설정 정보를 `.env`에 복사

### 2. Firestore 보안 규칙 설정

`firestore.rules` 파일이 프로젝트에 포함되어 있습니다. Firebase에 배포하면 자동으로 적용됩니다.

주요 규칙:
- **읽기**: 누구나 가능
- **생성**: 데이터 검증 통과 시 가능
- **수정**: 좋아요, 댓글, 신고만 가능 (원본 내용 수정 불가)
- **삭제**: 누구나 가능 (관리자 대시보드용)

### 3. Firebase 배포

```bash
# Firebase CLI 로그인
firebase login

# 프로젝트 초기화 (최초 1회)
firebase init

# 빌드 및 배포
npm run build
firebase deploy
```

배포 완료 후 제공되는 Hosting URL로 접속할 수 있습니다.

## 데이터 모델

### Postit (포스트잇)

```typescript
interface Postit {
  id: string              // 문서 ID
  text: string            // 내용 (최대 200자)
  color: string           // 색상 (HEX 코드)
  position: {             // 화면 상 위치
    x: number
    y: number
  }
  createdAt: Date         // 생성 시간
  likes: number           // 좋아요 수
  comments: Comment[]     // 댓글 배열
  nickname?: string       // 닉네임 (선택사항)
  reportCount?: number    // 신고 횟수 (선택사항)
}
```

### Comment (댓글)

```typescript
interface Comment {
  id: string              // 댓글 ID
  text: string            // 댓글 내용
  createdAt: Date         // 작성 시간
}
```

## 주요 컴포넌트 설명

### PostitForm
포스트잇 작성 폼 컴포넌트
- 내용 입력 (최대 200자)
- 색상 선택 (5가지)
- 닉네임 입력 (최대 20자, 선택사항)
- 실시간 글자 수 표시

### SearchBar
검색 바 컴포넌트
- 검색 타입 선택 드롭다운 (전체/내용/닉네임)
- 검색어 입력
- 검색 버튼
- 검색어 초기화 버튼

### Sky
포스트잇 하늘 화면
- 무한 스크롤
- 포스트잇 클릭 시 모달 표시
- 애니메이션 효과

### PostitModal
포스트잇 상세 모달
- 좋아요 기능
- 댓글 작성 및 표시
- 신고 기능
- 상대 시간 표시 (방금 전, N분 전 등)

### Admin
관리자 대시보드
- 비밀번호 인증
- 신고된 포스트잇 목록
- 필터링 (최소 신고 횟수)
- 삭제 및 신고 무시 기능
- 실시간 통계

## 환경 변수

| 변수명 | 설명 | 필수 여부 |
|--------|------|-----------|
| `VITE_FIREBASE_API_KEY` | Firebase API 키 | 필수 |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase 인증 도메인 | 필수 |
| `VITE_FIREBASE_PROJECT_ID` | Firebase 프로젝트 ID | 필수 |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase Storage 버킷 | 필수 |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase 메시징 발신자 ID | 필수 |
| `VITE_FIREBASE_APP_ID` | Firebase 앱 ID | 필수 |
| `VITE_ADMIN_PASSWORD` | 관리자 대시보드 비밀번호 | 선택 (기본값: admin1234) |

## 스크립트

```json
{
  "dev": "vite",                    // 개발 서버 실행
  "build": "tsc && vite build",     // 프로덕션 빌드
  "lint": "eslint .",               // 린트 검사
  "preview": "vite preview"         // 빌드 미리보기
}
```

## 보안 고려사항

### 클라이언트 사이드
- localStorage를 사용한 중복 좋아요/신고 방지
- 입력 데이터 길이 제한 (텍스트 200자, 닉네임 20자)

### 서버 사이드 (Firestore Rules)
- 데이터 타입 및 길이 검증
- 원본 내용 수정 불가
- 좋아요 1씩만 증감 가능
- 댓글 추가만 가능 (수정/삭제 불가)
- 신고 횟수 증가 또는 리셋만 가능

### 관리자 대시보드
- 환경 변수로 비밀번호 관리
- 프로덕션 환경에서는 Firebase Auth 또는 Cloud Functions 사용 권장

## 개발 히스토리

### v1.0.0 (2025-12-26)
- 초기 프로젝트 설정
- 포스트잇 작성 및 표시 기능
- 좋아요 및 댓글 기능
- 신고 기능 및 관리자 대시보드
- 닉네임 입력 기능 (커스텀 또는 랜덤)
- 검색 기능 (전체/내용/닉네임)
- Firebase Firestore 연동
- Firebase Hosting 배포

## 향후 개발 계획

- [ ] 소셜 로그인 (Google, GitHub 등)
- [ ] 프로필 페이지
- [ ] 태그 기능
- [ ] 좋아요 순 정렬
- [ ] 포스트잇 공유 기능
- [ ] 다크 모드
- [ ] 알림 기능
- [ ] Cloud Functions를 통한 서버 사이드 처리

## 라이선스

This project is licensed under the MIT License.

## 문의

프로젝트에 대한 문의사항이나 버그 리포트는 이슈로 등록해주세요.
