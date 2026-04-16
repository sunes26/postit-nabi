# PWA 아이콘 생성 가이드

## 현재 상태
`icon.svg` 파일이 생성되어 있습니다. 이 파일을 기반으로 PNG 아이콘을 생성해야 합니다.

## 필요한 아이콘 크기

PWA 및 모바일 지원을 위해 다음 크기의 PNG 아이콘이 필요합니다:

- `icon-192x192.png` - Android Chrome용
- `icon-512x512.png` - Android Chrome용 (고해상도)
- `apple-touch-icon.png` (180x180) - iOS Safari용

## 아이콘 생성 방법

### 옵션 1: 온라인 도구 사용 (추천)

1. **RealFaviconGenerator** (https://realfavicongenerator.net/)
   - `icon.svg` 업로드
   - 모든 플랫폼 아이콘 자동 생성
   - ZIP 파일 다운로드 후 public 폴더에 압축 해제

2. **PWA Asset Generator** (https://www.pwabuilder.com/imageGenerator)
   - `icon.svg` 업로드
   - 필요한 크기 선택 후 다운로드

### 옵션 2: Inkscape 사용

```bash
# 192x192 생성
inkscape icon.svg --export-filename=icon-192x192.png --export-width=192 --export-height=192

# 512x512 생성
inkscape icon.svg --export-filename=icon-512x512.png --export-width=512 --export-height=512

# iOS용 180x180 생성
inkscape icon.svg --export-filename=apple-touch-icon.png --export-width=180 --export-height=180
```

### 옵션 3: ImageMagick 사용

```bash
# SVG를 PNG로 변환
convert -background none icon.svg -resize 192x192 icon-192x192.png
convert -background none icon.svg -resize 512x512 icon-512x512.png
convert -background none icon.svg -resize 180x180 apple-touch-icon.png
```

## 아이콘 배치

생성된 아이콘 파일들을 `public/` 폴더에 다음과 같이 배치:

```
public/
├── icon.svg
├── icon-192x192.png
├── icon-512x512.png
└── apple-touch-icon.png
```

## 참고사항

- 아이콘은 정사각형이어야 합니다
- 배경은 투명하거나 브랜드 컬러를 사용하세요
- 아이콘이 작은 크기에서도 잘 보이도록 단순한 디자인을 권장합니다
- 생성 후 `manifest.json`과 `index.html`에서 경로를 확인하세요
