'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import LayoutShell from '@/components/LayoutShell';
import SectionCard from '@/components/SectionCard';
import { listEntitlements, listOrders, listReports } from '@/lib/browserStore';

export default function MyPage() {
  const [reports, setReports] = useState([]);
  const [orders, setOrders] = useState([]);
  const [entitlements, setEntitlements] = useState([]);

  useEffect(() => {
    setReports(listReports().slice(0, 5));
    setOrders(listOrders().slice(0, 5));
    setEntitlements(listEntitlements().slice(0, 5));
  }, []);

  return (
    <LayoutShell>
      <SectionCard eyebrow="MY PAGE" title="내 사주 보관함" accent>
        <p className="lead">같은 브라우저에서 생성한 무료 결과, 결제 내역, 프리미엄 권한을 여기에서 다시 확인할 수 있습니다.</p>
        <div className="tag-row">
          <span className="tag">최근 해석 {reports.length}건</span>
          <span className="tag">주문 {orders.length}건</span>
          <span className="tag">활성 권한 {entitlements.length}건</span>
        </div>
      </SectionCard>

      <SectionCard eyebrow="REPORT ARCHIVE" title="최근 리포트">
        {reports.length ? (
          <ul className="bullet-list">
            {reports.map((item) => (
              <li key={item.id}>
                <Link href={`/result/${item.id}`}>{item.input?.name || '사용자'} · {String(item.createdAt || '').slice(0, 10)} · 다시 보기</Link>
              </li>
            ))}
          </ul>
        ) : <p className="muted">아직 생성된 리포트가 없습니다.</p>}
      </SectionCard>

      <SectionCard eyebrow="ORDER HISTORY" title="최근 주문">
        {orders.length ? (
          <ul className="bullet-list">
            {orders.map((item) => <li key={item.id}>{item.productName} · {Number(item.amount || 0).toLocaleString()}원 · {item.status}</li>)}</ul>
        ) : <p className="muted">결제 내역이 없습니다.</p>}
      </SectionCard>

      <SectionCard eyebrow="PREMIUM STATUS" title="권한 상태">
        {entitlements.length ? (
          <ul className="bullet-list">
            {entitlements.map((item) => <li key={item.id}>{item.productCode} · {item.status}</li>)}</ul>
        ) : <p className="muted">활성 권한이 없습니다.</p>}
      </SectionCard>
    </LayoutShell>
  );
}
