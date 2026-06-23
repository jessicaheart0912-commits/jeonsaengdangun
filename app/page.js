import Image from 'next/image';
import Link from 'next/link';
import LayoutShell from '@/components/LayoutShell';
import SectionCard from '@/components/SectionCard';

const services = [
  {
    title: '기본 사주풀이',
    desc: '타고난 성향, 강한 기운, 보완이 필요한 흐름을 무료로 먼저 확인하는 시작 해석',
    badge: '무료 시작',
    href: '/saju'
  },
  {
    title: '오늘의 운세',
    desc: '오늘 연애운, 재물운, 관계 흐름에서 무엇을 조심하고 어디를 밀어야 하는지 빠르게 보는 카드',
    badge: '오늘 확인',
    href: '/saju'
  },
  {
    title: '궁합 리포트',
    desc: '두 사람의 감정선, 충돌 포인트, 오래 가는 관계를 위한 대화 포인트까지 읽어주는 궁합 해석',
    badge: '연애 특화',
    href: '/compatibility'
  },
  {
    title: '프리미엄 해석',
    desc: '연애, 재물, 직업 흐름을 더 깊게 보고 저장·재열람까지 이어가는 확장 해석',
    badge: '프리미엄',
    href: '/checkout?product=premium_30d'
  }
];

const reviews = [
  {
    name: '김서윤',
    tag: '30대 직장인',
    body: '무료 사주만 봤는데도 제 성향이 꽤 정확해서 놀랐어요. 읽다 보니 연애운과 재물운이 더 궁금해져서 상세 리포트까지 바로 봤습니다.'
  },
  {
    name: '박도현',
    tag: '재방문 사용자',
    body: '오늘 흐름이랑 사람 관계 운을 짧고 바로 이해되게 보여줘서 좋았어요. 특히 지금 어떤 선택을 미루고 무엇부터 해야 할지 감이 잡혔어요.'
  },
  {
    name: '이하린',
    tag: '콘텐츠 기획자',
    body: '궁합 결과에서 서로 부딪히는 포인트를 콕 짚어줘서 의외로 실용적이었어요. 감정선 해석이 막연하지 않고 대화 포인트로 이어져서 좋았습니다.'
  }
];

const plans = [
  {
    name: '상세 사주 리포트',
    price: '₩29,900',
    description: '타고난 성향, 연애, 재물, 일 흐름까지 한 번에 보는 핵심 리포트',
    cta: '/checkout?product=saju_premium_report'
  },
  {
    name: '궁합 리포트',
    price: '₩24,900',
    description: '두 사람의 감정선과 관계 포인트를 깊게 보는 리포트',
    cta: '/checkout?product=compatibility_report'
  },
  {
    name: '프리미엄 30일',
    price: '₩55,000',
    description: '하루 약 1,833원 · AI 확장 해석과 저장/재열람을 포함한 30일 플랜',
    cta: '/checkout?product=premium_30d',
    featured: true
  }
];

const ritualSteps = [
  '생년월일·출생시간 입력',
  '무료 기본 해석 확인',
  '맞는다고 느껴지면 상세 결제',
  '원할 때 다시 열람'
];

export default function HomePage() {
  return (
    <LayoutShell>
      <section className="landing-hero-panel glass-card glass-card--strong">
        <div className="hero-copy">
          <p className="eyebrow">AI SAJU · LOVE · MONEY · WORK</p>
          <div className="hero-badge">오늘의 흐름 무료 확인</div>
          <h1 className="hero-title">타고난 기운부터<br />오늘의 흐름까지,<br />내 사주를 먼저 무료로 확인하세요</h1>
          <p className="lead hero-lead">
            생년월일과 출생시간만 입력하면 성향, 연애운, 재물운, 일 흐름의 기본 해석을 바로 보여드립니다.
            맞다고 느껴질 때만 상세 사주 · 궁합 · 프리미엄 해석으로 이어가면 됩니다.
          </p>
          <div className="button-row">
            <Link href="/saju" className="primary-button">내 사주 무료로 확인하기</Link>
            <Link href="/compatibility" className="ghost-button">우리 궁합 먼저 보기</Link>
          </div>
          <div className="landing-metrics two-columns">
            <div><strong>타고난 성향</strong><span>내 기질과 강한 오행을 빠르게 확인</span></div>
            <div><strong>오늘의 흐름</strong><span>연애·돈·일 운의 방향성을 먼저 보기</span></div>
            <div><strong>궁합까지 확장</strong><span>두 사람의 감정선과 충돌 포인트 확인</span></div>
            <div><strong>맞을 때만 결제</strong><span>무료 해석 후 필요한 결과만 깊게 열람</span></div>
          </div>
        </div>

        <div className="hero-stage">
          <div className="hero-stage__portraitSection">
            <div className="hero-stage__halo" />
            <div className="hero-stage__spark hero-stage__spark--left" />
            <div className="hero-stage__spark hero-stage__spark--right" />
            <div className="hero-stage__portraitWrap">
              <div className="hero-stage__portraitAura" />
              <Image
                src="/shinnyeo-hero.png"
                alt="신비로운 젊은 신녀 캐릭터"
                width={768}
                height={1024}
                priority
                className="hero-stage__portrait"
              />
            </div>
          </div>
          <div className="hero-stage__characters">
            <article className="character-card character-card--left">
              <span className="character-card__title">단군</span>
              <strong>타고난 기운</strong>
              <p>오행 균형과 본래 성향을 읽어주는 안내자</p>
            </article>
            <article className="character-card character-card--right character-card--shinnyeo">
              <span className="character-card__title">신녀</span>
              <strong>오늘의 흐름</strong>
              <p>연애·재물·관계의 변화를 섬세하게 읽는 해석자</p>
            </article>
          </div>
          <div className="hero-stage__card">
            <span className="mini-chip">DANGUN · SHINNYEO</span>
            <h3>단군과 신녀가 읽어주는 오늘의 사주</h3>
            <p>무료 결과에서 성향과 오늘의 흐름을 먼저 보고, 더 궁금한 영역만 상세 해석으로 이어가세요.</p>
            <div className="hero-runes">
              <span>연애운</span>
              <span>재물운</span>
              <span>직업운</span>
            </div>
          </div>
        </div>
      </section>

      <SectionCard title="무료로 먼저 확인할 수 있는 항목" eyebrow="FREE SAJU ENTRY" accent>
        <div className="landing-service-grid">
          {services.map((service) => (
            <Link key={service.title} href={service.href} className="landing-service-card linked-card">
              <span className="service-badge">{service.badge}</span>
              <h3>{service.title}</h3>
              <p>{service.desc}</p>
              <span className="card-link">지금 확인</span>
            </Link>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="사주 확인 흐름" eyebrow="HOW IT WORKS">
        <div className="ritual-flow-grid">
          {ritualSteps.map((step, index) => (
            <article key={step} className="ritual-card">
              <span className="ritual-index">0{index + 1}</span>
              <strong>{step}</strong>
            </article>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="무료 확인 후 남긴 후기" eyebrow="REAL SAJU REVIEWS">
        <div className="landing-review-grid">
          {reviews.map((review) => (
            <article key={review.name} className="landing-review-card">
              <div className="stars">★★★★★</div>
              <p>{review.body}</p>
              <div className="review-user">
                <div className="review-avatar">{review.name[0]}</div>
                <div>
                  <strong>{review.name}</strong>
                  <span>{review.tag}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="가장 많이 선택하는 해석 상품" eyebrow="PREMIUM OFFER" accent>
        <div className="landing-pricing-grid">
          {[plans[0], plans[2], plans[1]].map((plan) => (
            <article key={plan.name} className={`landing-pricing-card ${plan.featured ? 'featured' : ''}`}>
              {plan.featured ? <span className="service-badge">가장 깊은 해석</span> : null}
              {!plan.featured && plan.name === '상세 사주 리포트' ? <span className="service-badge">가장 많이 선택</span> : null}
              {!plan.featured && plan.name === '궁합 리포트' ? <span className="service-badge">연애·관계 특화</span> : null}
              <h3>{plan.name}</h3>
              <strong>{plan.price}</strong>
              <p>{plan.description}</p>
              <Link href={plan.cta} className={plan.name === '상세 사주 리포트' ? 'primary-button block-button' : 'ghost-button block-button'}>
                {plan.name === '상세 사주 리포트' ? '내 상세 해석 열기' : plan.name === '프리미엄 30일' ? '30일 프리미엄 시작하기' : '우리 궁합 자세히 보기'}
              </Link>
            </article>
          ))}
        </div>
        <div className="payment-trust-row">
          <span>무료 결과 먼저 확인</span>
          <span>PayApp 링크결제 연결</span>
          <span>모바일 1분 시작</span>
          <span>필요할 때만 상세 해석</span>
        </div>
      </SectionCard>
    </LayoutShell>
  );
}
