# 날씨 알리미 PWA

Open-Meteo 예보를 이용해 현재 위치의 비, 체감 추위, 강풍 위험을 알려주는 설치형 웹앱입니다.

## 배포

1. 이 폴더를 GitHub 저장소의 루트에 올립니다.
2. GitHub 저장소 **Settings → Pages → Build and deployment → Source**에서 **GitHub Actions**를 선택합니다.
3. `main` 브랜치에 푸시하면 Actions가 자동으로 배포합니다.

GitHub Pages는 정적 호스팅입니다. 따라서 이 앱의 자동 새로고침과 브라우저 알림은 앱이 열려 있는 동안 작동합니다. 앱이 완전히 종료된 상태에서 정해진 시각에 푸시를 보내려면 Vercel/Cloudflare Workers/Firebase 등 별도 백엔드와 Web Push 구성이 필요합니다.
