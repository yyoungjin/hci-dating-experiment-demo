# HCI Dating Experiment Demo

이 프로젝트는 HCI 실험 제출용 Next.js 데모입니다.

제출용으로 공유하기 쉽도록 실제 DB 연결과 원본 DB 의존성은 제거했습니다. 추천 후보, 매칭 퍼센트, 가치관 분석 문장은 모두 프로젝트 내부의 더미데이터/하드코딩 데이터로 구성되어 있습니다.

- 추천 후보 데이터: `lib/localDb.ts` 안의 익명 데모 유저 사용
- 가치관 답변/분석 문장: `lib/localDb.ts` 안의 데모 분석 세트 사용
- 매칭 퍼센트: 모든 추천 후보 81%로 고정
- 실험 결과 저장: 로컬 실행 시 `data/experiment_results.json`에 기록

따라서 이 앱은 실제 데이팅 서비스나 실제 매칭 시스템이 아니라, AI 추천 대기 경험이 사용자 신뢰도 평가에 미치는 영향을 관찰하기 위한 로컬 실험 프로토타입입니다.

## Getting Started

First, install dependencies:

```bash
npm install
```

Then, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
