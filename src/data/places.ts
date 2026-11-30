import type { RecommendedPlace } from '../types/meetup';

interface PlaceTemplate {
  nameSuffix: string;
  desc: string;
  rating: number;
  reviewCount: number;
  distance: string;
  priceRange: string;
  couponTitle: string;
  couponPrefix: string;
  features: string[];
}

const REGION_CURATED_PLACES: Record<string, Record<string, RecommendedPlace[]>> = {
  강남역: {
    한식: [
      {
        id: 'gn-kor-1',
        name: '강남 진미한우국밥 & 수육',
        category: '한식',
        desc: '12인 프라이빗 단체룸 완비 · 깊은 한우 수육과 전골',
        rating: 4.8,
        reviewCount: 412,
        distance: '강남역 11번 출구 도보 3분',
        priceRange: '1인 2~3만원대',
        couponTitle: '테이블당 음료 1병 무료 쿠폰',
        couponCode: 'MANNAYO-GN01',
        features: ['단체석 완비', '콜키지 프리', '당일 예약 가능'],
      },
      {
        id: 'gn-kor-2',
        name: '고반식당 강남점',
        category: '한식',
        desc: '14일 숙성 한돈 삼겹살 & 김치찌개 · 직원 그릴링',
        rating: 4.7,
        reviewCount: 689,
        distance: '강남역 4번 출구 도보 4분',
        priceRange: '1인 2~3만원대',
        couponTitle: '전체 결제 10% 제휴 할인',
        couponCode: 'MANNAYO-GOBAN10',
        features: ['구워주는 서비스', '넓은 좌석 간격', '와이파이'],
      },
    ],
    양식: [
      {
        id: 'gn-west-1',
        name: '마녀주방 강남점',
        category: '양식',
        desc: '시그니처 크림 파스타 & 부채살 스테이크 셰어 세트',
        rating: 4.6,
        reviewCount: 520,
        distance: '강남역 11번 출구 도보 5분',
        priceRange: '1인 2만원대',
        couponTitle: '스파클링 에이드 2잔 무료',
        couponCode: 'MANNAYO-WITCH2',
        features: ['단체 테이블', '감성 인테리어', '포토존'],
      },
      {
        id: 'gn-west-2',
        name: '브릭오븐 피자',
        category: '양식',
        desc: '화덕에 구운 20인치 뉴욕 스타일 하프앤하프 피자',
        rating: 4.8,
        reviewCount: 891,
        distance: '강남역 11번 출구 도보 6분',
        priceRange: '1인 1.8만원대',
        couponTitle: '트러플 감자튀김 증정 쿠폰',
        couponCode: 'MANNAYO-BRICK',
        features: ['4~8인 셰어 최적', '수제 맥주', '테라스'],
      },
    ],
    일식: [
      {
        id: 'gn-jp-1',
        name: '스시마이우 강남역점',
        category: '일식',
        desc: '제철 활어 스시 & 따끈한 나베와 하이볼 페어링',
        rating: 4.7,
        reviewCount: 342,
        distance: '강남역 10번 출구 도보 2분',
        priceRange: '1인 2~3만원대',
        couponTitle: '미니 우동 전원 서비스',
        couponCode: 'MANNAYO-SUSHI',
        features: ['역세권', '개별 주문 태블릿', '빠른 회전'],
      },
      {
        id: 'gn-jp-2',
        name: '카츠바이콘반',
        category: '일식',
        desc: '저온 숙성 프리미엄 돈카츠 & 모둠 가츠 정식',
        rating: 4.9,
        reviewCount: 745,
        distance: '신논현역 5번 출구 도보 4분',
        priceRange: '1인 1.8만원대',
        couponTitle: '모임 총액 5% 즉시 할인',
        couponCode: 'MANNAYO-KATSU5',
        features: ['캐치테이블 제휴', '깔끔한 좌석', '런치/디너'],
      },
    ],
    '카페/디저트': [
      {
        id: 'gn-cafe-1',
        name: '알베르 (ALVER)',
        category: '카페/디저트',
        desc: '4층 규모 대형 테라스 카페 · 대화하기 좋은 넓은 테이블',
        rating: 4.7,
        reviewCount: 1120,
        distance: '강남역 11번 출구 도보 7분',
        priceRange: '1인 7천~1.2만원',
        couponTitle: '아메리카노 1+1 쿠폰',
        couponCode: 'MANNAYO-ALVER',
        features: ['대형 좌석', '콘센트 완비', '자정까지 영업'],
      },
    ],
  },
  '판교/분당': {
    한식: [
      {
        id: 'pg-kor-1',
        name: '판교 담솥 & 능이백숙',
        category: '한식',
        desc: '테크노밸리 직장인 회식 명소 · 정갈한 솥밥과 보양 전골',
        rating: 4.8,
        reviewCount: 380,
        distance: '판교역 1번 출구 도보 4분',
        priceRange: '1인 2~3만원대',
        couponTitle: '테이블당 감자전 1접시 무료',
        couponCode: 'MANNAYO-PG01',
        features: ['단체룸 완비', '주차 2시간 지원', '사전 예약'],
      },
    ],
    양식: [
      {
        id: 'pg-west-1',
        name: '아비뉴프랑 멜팅샵',
        category: '양식',
        desc: '바질 리조또 & 립아이 스테이크 · 모임하기 좋은 넓은 홀',
        rating: 4.7,
        reviewCount: 495,
        distance: '판교역 1번 출구 도보 3분',
        priceRange: '1인 2.5~3.5만원',
        couponTitle: '에이드 2잔 무료 증정',
        couponCode: 'MANNAYO-PGW1',
        features: ['아비뉴프랑 주차', '8인 단체석', '와인 콜키지'],
      },
    ],
  },
  '수원 인계동': {
    한식: [
      {
        id: 'sw-kor-1',
        name: '수원 본수원갈비 인계점',
        category: '한식',
        desc: '수원 대표 생갈비 & 양념갈비 · 16인 프라이빗 룸 완비',
        rating: 4.8,
        reviewCount: 920,
        distance: '수원시청역 8번 출구 도보 5분',
        priceRange: '1인 3~4만원대',
        couponTitle: '된장찌개 & 냉면 1그릇 서비스',
        couponCode: 'MANNAYO-SW01',
        features: ['발렛 파킹', '대형 룸 완비', '회식 추천'],
      },
    ],
  },
  '인천 송도': {
    양식: [
      {
        id: 'ic-west-1',
        name: '센트럴파크 더테라스 비스트로',
        category: '양식',
        desc: '송도 야경 뷰 파스타 & 화덕 피자 · 모임 코스 인기',
        rating: 4.7,
        reviewCount: 410,
        distance: '센트럴파크역 도보 5분',
        priceRange: '1인 2.5만원대',
        couponTitle: '트러플 감자튀김 무료 제공',
        couponCode: 'MANNAYO-IC01',
        features: ['야경 테라스', '무료 주차', '단체 예약'],
      },
    ],
  },
  '춘천 명동': {
    한식: [
      {
        id: 'cc-kor-1',
        name: '춘천 명동 1번지 닭갈비',
        category: '한식',
        desc: '국내산 생닭 철판 닭갈비 & 막국수 · 넓은 단체 홀',
        rating: 4.8,
        reviewCount: 640,
        distance: '춘천 명동 닭갈비골목 입구',
        priceRange: '1인 1.6만원대',
        couponTitle: '치즈 사리 또는 볶음밥 서비스',
        couponCode: 'MANNAYO-CC01',
        features: ['단체석 완비', '웨이팅 패스', '주차 지원'],
      },
    ],
  },
  '강릉 교동': {
    '카페/디저트': [
      {
        id: 'gr-cafe-1',
        name: '교동 로스터즈 하우스',
        category: '카페/디저트',
        desc: '강릉 스페셜티 드립 커피 & 크로플 · 넓은 모임 테이블',
        rating: 4.8,
        reviewCount: 512,
        distance: '강릉역 차량 6분 · 교동택지',
        priceRange: '1인 8천원대',
        couponTitle: '아메리카노 1+1 제휴 쿠폰',
        couponCode: 'MANNAYO-GR01',
        features: ['주차 편리', '넓은 좌석', '디저트 다양'],
      },
    ],
    한식: [
      {
        id: 'gr-kor-1',
        name: '강릉 장칼국수 & 옹심이 본가',
        category: '한식',
        desc: '얼큰한 강릉식 장칼국수와 수육 · 현지인 추천 맛집',
        rating: 4.7,
        reviewCount: 389,
        distance: '교동택지 중심가 도보 3분',
        priceRange: '1인 1.5만원대',
        couponTitle: '메밀전병 1접시 무료',
        couponCode: 'MANNAYO-GR02',
        features: ['당일 예약', '단체 테이블', '포장 가능'],
      },
    ],
  },
  '대전 둔산동': {
    한식: [
      {
        id: 'dj-kor-1',
        name: '둔산 태화장 한우곱창전골',
        category: '한식',
        desc: '깊은 국물의 한우 곱창전골 & 묵은지 수육 · 회식 1순위',
        rating: 4.8,
        reviewCount: 472,
        distance: '시청역 7번 출구 도보 4분',
        priceRange: '1인 2.5만원대',
        couponTitle: '테이블당 음료 2병 무료',
        couponCode: 'MANNAYO-DJ01',
        features: ['프라이빗 룸', '주차 지원', '늦은 영업'],
      },
    ],
    '카페/디저트': [
      {
        id: 'dj-cafe-1',
        name: '성심당 케익부띠끄 & 둔산 라운지',
        category: '카페/디저트',
        desc: '대전 대표 베이커리 디저트와 넉넉한 티 타임 좌석',
        rating: 4.9,
        reviewCount: 1420,
        distance: '갤러리아 타임월드 인근 도보 3분',
        priceRange: '1인 1만원대',
        couponTitle: '아메리카노 20% 할인 쿠폰',
        couponCode: 'MANNAYO-DJ02',
        features: ['포장 편리', '대형 좌석', '시그니처 메뉴'],
      },
    ],
  },
  '전주 신시가지': {
    한식: [
      {
        id: 'jj-kor-1',
        name: '전주 풍남정 한정식 & 갈비찜',
        category: '한식',
        desc: '전라도 손맛 18첩 반상과 매운 갈비찜 · 가족/동기 모임',
        rating: 4.8,
        reviewCount: 530,
        distance: '전북도청 인근 도보 4분',
        priceRange: '1인 2.5만원대',
        couponTitle: '전통 모주 1병 또는 음료 무료',
        couponCode: 'MANNAYO-JJ01',
        features: ['단독 룸 완비', '무료 주차', '상차림 정갈'],
      },
    ],
  },
  '광주 상무지구': {
    한식: [
      {
        id: 'gj-kor-1',
        name: '상무 송정 떡갈비 & 육전 명가',
        category: '한식',
        desc: '참숯 떡갈비와 즉석 소고기 육전 · 10인 이상 단체석 보유',
        rating: 4.8,
        reviewCount: 615,
        distance: '상무역 4번 출구 도보 5분',
        priceRange: '1인 2~3만원대',
        couponTitle: '모임 결제 10% 제휴 할인',
        couponCode: 'MANNAYO-GJ01',
        features: ['대형 주차장', '단체룸', '구워주는 육전'],
      },
    ],
  },
  '부산 서면': {
    한식: [
      {
        id: 'bs-kor-1',
        name: '서면 맛찬들 왕소금구이',
        category: '한식',
        desc: '부산 1티어 숙성 삼겹·목살 & 솥밥 · 직원 직접 그릴링',
        rating: 4.8,
        reviewCount: 1050,
        distance: '서면역 2번 출구 도보 4분',
        priceRange: '1인 2.5만원대',
        couponTitle: '된장술밥 & 음료 1병 무료',
        couponCode: 'MANNAYO-BS01',
        features: ['웨이팅 패스', '단체 테이블', '그릴링 서비스'],
      },
    ],
    일식: [
      {
        id: 'bs-jp-1',
        name: '서면 전포 이자카야 호시',
        category: '일식',
        desc: '제철 숙성 사시미 모둠 & 나가사키 나베 · 아늑한 룸',
        rating: 4.7,
        reviewCount: 428,
        distance: '전포역 7번 출구 도보 3분',
        priceRange: '1인 2.5~3.5만원',
        couponTitle: '하이볼 1+1 제휴 혜택',
        couponCode: 'MANNAYO-BS02',
        features: ['파티션 좌석', '사케 페어링', '새벽 2시 마감'],
      },
    ],
  },
  '부산 해운대': {
    한식: [
      {
        id: 'bh-kor-1',
        name: '해운대 암소갈비 & 한우전골 하우스',
        category: '한식',
        desc: '해운대 명물 생갈비와 감자사리 · 모임/접대 최적 공간',
        rating: 4.9,
        reviewCount: 880,
        distance: '해운대역 5번 출구 도보 6분',
        priceRange: '1인 3~4만원대',
        couponTitle: '전통차 & 디저트 전원 제공',
        couponCode: 'MANNAYO-BH01',
        features: ['발렛 주차', '프라이빗 룸', '오션뷰 인근'],
      },
    ],
  },
  '대구 동성로': {
    한식: [
      {
        id: 'dg-kor-1',
        name: '동성로 뭉티기 & 한우육회 본가',
        category: '한식',
        desc: '당일 도축 신선한 대구 뭉티기와 육전 · 단체 회식 인기',
        rating: 4.8,
        reviewCount: 540,
        distance: '중앙로역 2번 출구 도보 4분',
        priceRange: '1인 2.5만원대',
        couponTitle: '소고기 무국 무한 리필 + 음료 무료',
        couponCode: 'MANNAYO-DG01',
        features: ['단체석 완비', '현지인 추천', '당일 예약'],
      },
    ],
  },
  '제주시 연동': {
    한식: [
      {
        id: 'jeju-kor-1',
        name: '연동 흑돼지 본가 돔베',
        category: '한식',
        desc: '제주산 백탄 초벌 흑돼지 오겹살 & 멜젓 볶음밥',
        rating: 4.9,
        reviewCount: 790,
        distance: '제주시청·연동 신제주 로터리 도보 4분',
        priceRange: '1인 3만원대',
        couponTitle: '제주 감귤 에이드 2잔 무료',
        couponCode: 'MANNAYO-JJ99',
        features: ['대형 주차장', '단체 테이블', '친절한 그릴링'],
      },
    ],
  },
};

const CATEGORY_TEMPLATES: Record<string, PlaceTemplate[]> = {
  한식: [
    {
      nameSuffix: '담소 한우전골 & 솥밥',
      desc: '단체룸 완비 · 정갈한 제철 반찬과 한우 전골',
      rating: 4.8,
      reviewCount: 318,
      distance: '중심 상권 도보 4분',
      priceRange: '1인 2~3만원대',
      couponTitle: '전통주 또는 음료 1병 무료',
      couponPrefix: 'HAN',
      features: ['단체룸 완비', '조용한 분위기', '예약 확정'],
    },
    {
      nameSuffix: '화로 숙성 삼겹 본가',
      desc: '초벌 숙성육 전문 · 8인 이상 긴 테이블 보유',
      rating: 4.7,
      reviewCount: 486,
      distance: '중심 상권 도보 5분',
      priceRange: '1인 2만원대',
      couponTitle: '모임 결제 10% 제휴 할인',
      couponPrefix: 'PORK',
      features: ['그릴링 서비스', '환기 시스템', '회식 인기'],
    },
  ],
  양식: [
    {
      nameSuffix: '오스테리아 테이블',
      desc: '수제 생면 파스타 & 화덕 피자 · 모임 코스 제공',
      rating: 4.7,
      reviewCount: 274,
      distance: '중심 상권 도보 5분',
      priceRange: '1인 2.5만원대',
      couponTitle: '하우스 에이드 2잔 무료 증정',
      couponPrefix: 'WEST',
      features: ['코스 예약', '분위기 좋은 조명', '와인 페어링'],
    },
    {
      nameSuffix: '어반 브릭 비스트로',
      desc: '스테이크 플래터 & 샐러드 · 넓은 홀과 유연한 좌석 배치',
      rating: 4.6,
      reviewCount: 192,
      distance: '중심 상권 도보 6분',
      priceRange: '1인 2~3만원대',
      couponTitle: '트러플 프라이즈 서비스 쿠폰',
      couponPrefix: 'BIST',
      features: ['6~12인 단체 가능', '생일/기념일', '주차 가능'],
    },
  ],
  일식: [
    {
      nameSuffix: '이치바 이자카야 & 스시',
      desc: '제철 사시미와 꼬치 모둠 · 프라이빗 파티션 좌석',
      rating: 4.8,
      reviewCount: 365,
      distance: '중심 상권 도보 3분',
      priceRange: '1인 2.5~3.5만원',
      couponTitle: '하이볼 1+1 또는 우동 서비스',
      couponPrefix: 'JAPN',
      features: ['파티션 룸', '사케 리스트', '심야 영업'],
    },
    {
      nameSuffix: '돈카츠 공방 미소',
      desc: '바삭한 히레카츠와 냉소바 세트 · 깔끔한 다이닝',
      rating: 4.7,
      reviewCount: 241,
      distance: '중심 상권 도보 4분',
      priceRange: '1인 1.6만원대',
      couponTitle: '모임 총액 5% 즉시 할인',
      couponPrefix: 'MISO',
      features: ['빠른 식사', '1인 1정식', '청결 우수'],
    },
  ],
  중식: [
    {
      nameSuffix: '차이나 웍 라운지',
      desc: '바삭한 꿔바로우와 어향동고 · 원형 테이블 룸 완비',
      rating: 4.7,
      reviewCount: 298,
      distance: '중심 상권 도보 5분',
      priceRange: '1인 2~3만원대',
      couponTitle: '군만두 또는 연유꽃빵 서비스',
      couponPrefix: 'CHIN',
      features: ['원형 테이블', '룸 예약 가능', '단체 코스'],
    },
    {
      nameSuffix: '홍콩 미식관',
      desc: '수제 딤섬과 마라샹궈 · 가볍게 즐기는 중식 다이닝',
      rating: 4.6,
      reviewCount: 215,
      distance: '중심 상권 도보 4분',
      priceRange: '1인 1.8만원대',
      couponTitle: '테이블 음료 2캔 무료',
      couponPrefix: 'DIM',
      features: ['취향별 선택', '가성비', '당일 예약'],
    },
  ],
  '카페/디저트': [
    {
      nameSuffix: '아틀리에 로스터리',
      desc: '스페셜티 커피와 바스크 치즈케이크 · 넓은 대화 테이블',
      rating: 4.8,
      reviewCount: 410,
      distance: '중심 상권 도보 5분',
      priceRange: '1인 8천~1.3만원',
      couponTitle: '아메리카노 1+1 제휴 쿠폰',
      couponPrefix: 'CAFE',
      features: ['대형 테이블', '콘센트 다수', '조용한 공간'],
    },
    {
      nameSuffix: '테라스 베이커리 하우스',
      desc: '갓 구운 소금빵과 티 라운지 · 2차 수다 모임 추천',
      rating: 4.6,
      reviewCount: 263,
      distance: '중심 상권 도보 6분',
      priceRange: '1인 9천원대',
      couponTitle: '베이커리 10% 할인 쿠폰',
      couponPrefix: 'BAKE',
      features: ['야외 테라스', '디카페인 보유', '늦은 마감'],
    },
  ],
  '고기/구이': [
    {
      nameSuffix: '우대갈비 직화본점',
      desc: '참숯 직화 우대갈비와 된장술밥 · 쾌적한 닥트 시설',
      rating: 4.8,
      reviewCount: 512,
      distance: '중심 상권 도보 4분',
      priceRange: '1인 3만원대',
      couponTitle: '계란찜 + 음료 1병 무료',
      couponPrefix: 'MEAT',
      features: ['전문 구이 서비스', '단체석', '주차 지원'],
    },
  ],
  '호프/이자카야': [
    {
      nameSuffix: '탭하우스 크래프트 펍',
      desc: '수제 맥주 8종과 치킨 플래터 · 자유로운 모임 분위기',
      rating: 4.7,
      reviewCount: 334,
      distance: '중심 상권 도보 3분',
      priceRange: '1인 2만원대',
      couponTitle: '감자튀김 플래터 무료 제공',
      couponPrefix: 'PUB',
      features: ['생맥주 맛집', '대형 스크린', '새벽 1시 마감'],
    },
  ],
};

export function getRecommendedPlaces(region: string, category: string): RecommendedPlace[] {
  const cleanRegion = region.trim() || '강남역';
  const regionMap = REGION_CURATED_PLACES[cleanRegion];
  if (regionMap && regionMap[category]) {
    return regionMap[category];
  }

  for (const [key, catMap] of Object.entries(REGION_CURATED_PLACES)) {
    const shortKey = key.replace(/^(서울|경기|인천|강원|충북|충남|대전|세종|전북|전남|광주|경북|대구|경남|부산|울산|제주)\s+/, '');
    if ((cleanRegion.includes(shortKey) || shortKey.includes(cleanRegion.replace(/시$|구$|군$/, ''))) && catMap[category]) {
      return catMap[category];
    }
  }

  const templates = CATEGORY_TEMPLATES[category] || CATEGORY_TEMPLATES['한식'];
  return templates.map((tpl, index) => ({
    id: `${cleanRegion}-${category}-${index}`,
    name: `${cleanRegion} ${tpl.nameSuffix}`,
    category,
    desc: tpl.desc,
    rating: tpl.rating,
    reviewCount: tpl.reviewCount,
    distance: `${cleanRegion} ${tpl.distance}`,
    priceRange: tpl.priceRange,
    couponTitle: tpl.couponTitle,
    couponCode: `MANNAYO-${tpl.couponPrefix}${index + 1}`,
    features: tpl.features,
  }));
}
