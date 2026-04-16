# 프로젝트 구조

```
postit/
├── src/
│   ├── components/          # React 컴포넌트
│   │   ├── Sky.tsx         # Three.js로 구현된 하늘 배경
│   │   ├── Sky.css
│   │   ├── PostitForm.tsx  # 포스트잇 작성 폼
│   │   └── PostitForm.css
│   │
│   ├── config/             # 설정 파일
│   │   └── firebase.ts     # Firebase 초기화 및 설정
│   │
│   ├── types/              # TypeScript 타입 정의
│   │   └── index.ts        # 전역 타입 정의
│   │
│   ├── App.tsx             # 메인 앱 컴포넌트
│   ├── App.css
│   ├── main.tsx            # 앱 진입점
│   ├── index.css           # 전역 스타일
│   └── vite-env.d.ts       # Vite 환경 변수 타입 정의
│
├── public/                 # 정적 파일 (이미지, 폰트 등)
│
├── index.html              # HTML 템플릿
├── package.json            # 프로젝트 의존성
├── tsconfig.json           # TypeScript 설정
├── vite.config.ts          # Vite 빌드 설정
├── .env.example            # 환경 변수 예제
├── .gitignore              # Git 무시 파일
└── README.md               # 프로젝트 문서

```

## 주요 디렉토리 설명

### `/src/components`
재사용 가능한 React 컴포넌트들을 관리합니다.

- **Sky.tsx**: Three.js를 사용한 3D 하늘 배경 컴포넌트
- **PostitForm.tsx**: 사용자가 포스트잇을 작성하는 폼 컴포넌트

### `/src/config`
앱의 설정 파일들을 관리합니다.

- **firebase.ts**: Firebase 초기화 및 Firestore 데이터베이스 설정

### `/src/types`
TypeScript 타입 정의를 관리합니다.

- **index.ts**: Postit, PaperPlane 등 전역에서 사용되는 타입 정의

## 추가 예정 디렉토리

### `/src/hooks`
커스텀 React 훅들 (예: useFirestore, useAnimation)

### `/src/utils`
유틸리티 함수들 (예: 애니메이션 헬퍼, 좌표 계산)

### `/src/services`
API 및 서비스 레이어 (예: Firebase CRUD 작업)

### `/src/three`
Three.js 관련 컴포넌트 및 헬퍼 (예: PaperPlane, Postit3D)

## 컴포넌트 추가 예정

- **PaperPlane**: 종이비행기 3D 모델 및 애니메이션
- **Postit3D**: 3D 공간의 포스트잇 컴포넌트
- **PostitWall**: 하늘에 떠있는 포스트잇들을 관리하는 컴포넌트
