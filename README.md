# ConnectEase Korea - 인터넷 가입 사은품 비교

> 누구나 아는 곳보다 **더 줍니다**

KT, SK Broadband, LG U+ 인터넷/TV 가입 사은품 비교 및 접수 대행 서비스입니다.

## 주요 기능

- **요금제 비교**: 통신사별 인터넷 단독 및 TV 결합 요금제를 한눈에 비교
- **온라인 신청**: 3분이면 가입 신청 완료
- **사은품 즉시 지급**: 설치 당일 현금 사은품 지급
- **고객센터**: 전화(1533-9556), 카카오톡, 온라인 상담 지원

## 기술 스택

- **프론트엔드**: HTML, CSS (Apple-style Design System), Vanilla JavaScript
- **백엔드**: Node.js + Express
- **데이터베이스**: SQLite (better-sqlite3)
- **폰트**: Pretendard Variable (한국어 최적화)

## 로컬 실행

```bash
npm install
node server.js
```

서버가 `http://localhost:8081`에서 실행됩니다.

## 페이지 구성

| 페이지 | 경로 | 설명 |
|--------|------|------|
| 홈 | `/` | 랜딩페이지 (캐치프레이즈, 혜택 포인트, 요금제 미리보기) |
| 요금제 | `/plans.html` | 통신사/상품유형 필터 + 전체 요금제 |
| 신청 | `/apply.html` | 3단계 가입 신청 폼 |
| 고객센터 | `/contact.html` | 연락처 + FAQ |
| 관리자 | `/admin` | 주문 관리 대시보드 |

## 디자인 특징

- Apple 스타일 미니멀 디자인
- Pretendard 폰트 적용
- 심리학적 랜딩페이지 (PAS 기법)
- 반응형 모바일 대응

---

&copy; 2026 ConnectEase Korea
