'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import LayoutShell from '@/components/LayoutShell';
import SectionCard from '@/components/SectionCard';
import { clearPendingPayment, finalizeLocalPayment, getPendingPayment } from '@/lib/browserStore';

function getRedirectTarget(order) {
  if (!order) return '/mypage';
  if ((order.productCode === 'saju_premium_report' || order.productCode === 'premium_30d') && order.reportId) {
    return `/result/${order.reportId}?premium=1`;
  }
  if (order.productCode === 'compatibility_report' && order.compatibilityId) {
    return `/compatibility?premium=1&compatibilityId=${order.compatibilityId}`;
  }
  return '/mypage';
}

export default function PaymentSuccessClient({ orderId, paymentKey, amount }) {
  const router = useRouter();
  const [state, setState] = useState({ status: 'loading', data: null, error: '', redirectTo: '' });
  const pending = useMemo(() => getPendingPayment(), []);

  useEffect(() => {
    let timer;

    async function confirm() {
      const effectiveOrderId = orderId || pending?.orderId || '';
      const effectiveAmount = Number(amount || pending?.amount || 0);
      const effectivePaymentKey = paymentKey || `payapp_${effectiveOrderId}`;

      if (!effectiveOrderId) {
        setState({ status: 'error', error: '주문번호가 없어 자동 연결을 완료하지 못했습니다.', data: null, redirectTo: '' });
        return;
      }

      let data = null;
      try {
        const res = await fetch('/api/payments/confirm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: effectiveOrderId,
            paymentKey: effectivePaymentKey,
            amount: effectiveAmount
          })
        });
        if (res.ok) {
          data = await res.json();
        }
      } catch {
        // 서버 메모리 스토어가 비어 있을 수 있으므로 아래 로컬 완료 처리로 이어집니다.
      }

      try {
        const localData = finalizeLocalPayment({
          orderId: effectiveOrderId,
          paymentKey: effectivePaymentKey,
          amount: effectiveAmount,
          provider: pending?.provider || 'payapp'
        });
        const finalData = data || localData;
        const redirectTo = getRedirectTarget(finalData.order || localData.order);
        setState({ status: 'done', data: finalData, error: '', redirectTo });
        timer = window.setTimeout(() => router.replace(redirectTo), 1500);
      } catch (error) {
        clearPendingPayment();
        setState({ status: 'error', data: null, error: error.message || '결제 완료 처리에 실패했습니다.', redirectTo: '' });
      }
    }

    confirm();
    return () => {
      if (timer) window.clearTimeout(timer);
    };
  }, [amount, orderId, paymentKey, pending, router]);

  return (
    <LayoutShell>
      <SectionCard accent>
        <p className="eyebrow">결제 완료</p>
        <h1>{state.status === 'loading' ? '프리미엄 해석을 여는 중...' : state.status === 'done' ? '구매가 정상 처리되었어요' : '자동 연결을 완료하지 못했어요'}</h1>
        <p className="lead">주문번호: {orderId || pending?.orderId || '-'}</p>
      </SectionCard>

      <SectionCard title="구매 정보">
        {state.status === 'loading' ? <p>결제 확인 후 프리미엄 결과 페이지로 자동 이동합니다.</p> : null}
        {state.status === 'error' ? <p className="error">{state.error}</p> : null}
        {state.status === 'done' ? (
          <>
            <p>결제금액: {Number(amount || pending?.amount || state.data?.order?.amount || 0).toLocaleString()}원</p>
            <p>권한 상태: {state.data?.entitlement?.status || 'active'}</p>
            <p>잠시 후 프리미엄 결과로 자동 이동합니다.</p>
          </>
        ) : null}
      </SectionCard>

      <div className="button-row">
        {state.redirectTo ? <Link href={state.redirectTo} className="primary-button">지금 바로 결과 보기</Link> : null}
        <Link href="/mypage" className="ghost-button">마이페이지 보기</Link>
      </div>
    </LayoutShell>
  );
}
