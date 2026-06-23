'use client';

import { useEffect, useMemo, useState } from 'react';
import LayoutShell from '@/components/LayoutShell';
import SectionCard from '@/components/SectionCard';
import { saveOrder, setPendingPayment } from '@/lib/browserStore';

const fallbackProducts = {
  saju_premium_report: { code: 'saju_premium_report', name: '상세 사주 리포트', price: 29900 },
  compatibility_report: { code: 'compatibility_report', name: '궁합 리포트', price: 24900 },
  premium_30d: { code: 'premium_30d', name: '프리미엄 30일', price: 55000 }
};

function loadTossSdk() {
  return new Promise((resolve, reject) => {
    if (window.TossPayments) return resolve(window.TossPayments);
    const script = document.createElement('script');
    script.src = 'https://js.tosspayments.com/v1/payment';
    script.async = true;
    script.onload = () => resolve(window.TossPayments);
    script.onerror = () => reject(new Error('토스페이먼츠 SDK 로드에 실패했습니다.'));
    document.body.appendChild(script);
  });
}

function buildPayappUrl(baseUrl, successUrl) {
  try {
    const url = new URL(baseUrl);
    url.searchParams.set('returnurl', successUrl);
    url.searchParams.set('redirecturl', successUrl);
    return url.toString();
  } catch {
    return baseUrl;
  }
}

export default function CheckoutClient({ presetProduct = 'saju_premium_report', reportId, compatibilityId, paymentConfig }) {
  const [selected, setSelected] = useState(presetProduct);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [latestOrder, setLatestOrder] = useState(null);

  useEffect(() => {
    setSelected(presetProduct);
  }, [presetProduct]);

  const product = useMemo(() => fallbackProducts[selected], [selected]);
  const externalLink = paymentConfig?.payappLinks?.[selected] || '';

  async function createOrder() {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productCode: selected,
        reportId,
        compatibilityId,
        customerName: '게스트'
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || '주문 생성 실패');

    const order = {
      ...data.order,
      reportId: reportId || data.order.reportId || null,
      compatibilityId: compatibilityId || data.order.compatibilityId || null
    };

    setLatestOrder(order);
    saveOrder(order);
    return order;
  }

  async function handleMockOrder() {
    const order = await createOrder();
    window.location.href = `/payment/success?orderId=${order.id}&amount=${order.amount}&paymentKey=mock_${order.id}`;
  }

  async function handleTossOrder() {
    if (!paymentConfig?.clientKey) {
      throw new Error('토스 실결제 키가 설정되지 않았습니다.');
    }

    const order = await createOrder();
    const TossPayments = await loadTossSdk();
    const toss = TossPayments(paymentConfig.clientKey);
    await toss.requestPayment('카드', {
      amount: order.amount,
      orderId: order.id,
      orderName: order.orderName,
      customerName: order.customerName || '게스트',
      successUrl: `${window.location.origin}${paymentConfig.successPath}`,
      failUrl: `${window.location.origin}${paymentConfig.failPath}`
    });
  }

  async function handlePayappOrder() {
    if (!externalLink) {
      throw new Error('페이앱 상품별 결제링크가 아직 연결되지 않았습니다.');
    }

    const order = await createOrder();
    const successUrl = `${window.location.origin}/payment/success?orderId=${order.id}&amount=${order.amount}&provider=payapp`;

    setPendingPayment({
      orderId: order.id,
      amount: order.amount,
      productCode: order.productCode,
      reportId: order.reportId || null,
      compatibilityId: order.compatibilityId || null,
      provider: 'payapp',
      successUrl,
      createdAt: new Date().toISOString()
    });

    setMessage('결제 후 같은 브라우저로 돌아오면 프리미엄 해석을 자동으로 열어드립니다. 자동 복귀가 안 되면 뒤로 돌아오거나 사이트를 다시 열어주세요.');
    window.location.href = buildPayappUrl(externalLink, successUrl);
  }

  async function handleOrder() {
    setSubmitting(true);
    setMessage('');
    try {
      if (paymentConfig?.mode === 'live' && paymentConfig?.provider === 'toss') {
        await handleTossOrder();
      } else if (paymentConfig?.mode === 'live' && paymentConfig?.provider === 'payapp') {
        await handlePayappOrder();
      } else {
        await handleMockOrder();
      }
    } catch (err) {
      setMessage(err.message || '결제 준비 중 오류가 발생했습니다.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <LayoutShell>
      <SectionCard eyebrow="PREMIUM CHECKOUT" title="열어볼 해석 상품 선택" accent>
        <div className="option-list">
          {Object.values(fallbackProducts).map((item) => (
            <button key={item.code} type="button" className={`option-card ${selected === item.code ? 'selected' : ''}`} onClick={() => setSelected(item.code)}>
              <div>
                <strong>{item.name}</strong>
                <span>{item.price.toLocaleString()}원</span>
              </div>
              <span className="mini-chip">선택</span>
            </button>
          ))}
        </div>
      </SectionCard>

      <SectionCard eyebrow="PAYMENT GUIDE" title="결제 안내">
        <p className="lead"><strong>{paymentConfig?.provider === 'toss' ? '토스페이먼츠' : paymentConfig?.provider === 'payapp' ? '페이앱' : '포트원/기타'}</strong> · <strong>{paymentConfig?.mode === 'live' ? '실결제 모드' : '목업 모드'}</strong></p>
        <p className="lead">결제 후 같은 브라우저로 돌아오면 자동으로 결과 연결을 이어갑니다.</p>
        <ul className="bullet-list">
          <li>{paymentConfig?.message}</li>
          <li>결제 완료 후 자동 복귀되면 프리미엄 리포트 또는 권한 페이지로 이어집니다.</li>
          <li>{paymentConfig?.provider === 'payapp' ? '버튼을 누르면 안전한 결제 페이지로 이동합니다.' : '현재 MVP는 토스 기준 실결제 포인트와 목업 흐름을 함께 제공합니다.'}</li>
        </ul>
        <div className="payment-trust-row">
          <span>상품별 결제링크</span>
          <span>주문번호 생성</span>
          <span>자동 결과 연결</span>
        </div>
        {paymentConfig?.provider === 'payapp' && paymentConfig?.mode === 'live' ? (
          <div className="info-banner">
            <strong>현재 선택 상품 링크</strong>
            <span>{externalLink ? '연결 완료 · 결제 후 자동 열람 흐름 지원' : '미연결 - 환경변수에 URL 입력 필요'}</span>
          </div>
        ) : null}
        {latestOrder ? (
          <div className="mini-panel">
            <h3>최근 생성 주문</h3>
            <p className="lead">주문번호: {latestOrder.id}</p>
            <p className="lead">상품: {latestOrder.productName}</p>
          </div>
        ) : null}
        {message ? <p className="error">{message}</p> : null}
        <button className="primary-button block-button" disabled={submitting} onClick={handleOrder}>
          {submitting ? '결제 준비 중...' : product.code === 'saju_premium_report' ? '29,900원 결제하고 상세 사주 열기' : product.code === 'compatibility_report' ? '24,900원 결제하고 궁합 열기' : '55,000원 결제하고 프리미엄 시작하기'}
        </button>
      </SectionCard>
    </LayoutShell>
  );
}
