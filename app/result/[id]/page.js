'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import LayoutShell from '@/components/LayoutShell';
import SectionCard from '@/components/SectionCard';
import { getActiveEntitlementForReport, getReport, hasPremiumAccess } from '@/lib/browserStore';

export default function ResultPage({ params }) {
  const searchParams = useSearchParams();
  const [report, setReport] = useState(null);
  const [ready, setReady] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [accessProduct, setAccessProduct] = useState('saju_premium_report');

  useEffect(() => {
    try {
      const storedReport = getReport(params.id);
      const premiumQuery = searchParams.get('premium') === '1';
      const entitlement = getActiveEntitlementForReport(params.id);
      const premiumAccess = hasPremiumAccess(params.id);
      setUnlocked(premiumQuery || premiumAccess);
      setAccessProduct(entitlement?.productCode || 'saju_premium_report');
      if (storedReport?.id === params.id) {
        setReport(storedReport);
      }
    } catch (error) {
      console.error('report load failed', error);
    } finally {
      setReady(true);
    }
  }, [params.id, searchParams]);

  if (!ready) {
    return (
      <LayoutShell>
        <SectionCard eyebrow="LOADING RESULT" title="결과를 불러오는 중입니다" accent>
          <p className="lead">방금 생성한 사주 결과와 결제 권한을 연결하고 있어요.</p>
        </SectionCard>
      </LayoutShell>
    );
  }

  if (!report) {
    return (
      <LayoutShell>
        <SectionCard eyebrow="EMPTY STATE" title="결과를 찾을 수 없어요">
          <p className="lead">같은 브라우저에서 다시 생성하거나, 결제 완료 후 같은 기기로 돌아와 주세요.</p>
          <Link href="/saju" className="primary-button">다시 생성</Link>
        </SectionCard>
      </LayoutShell>
    );
  }

  const isPremium30 = accessProduct === 'premium_30d';
  const sections = isPremium30 ? (report.premium30Sections || report.premiumSections || []) : (report.premiumSections || []);
  const featureList = isPremium30 ? (report.premium30 || report.premium || []) : (report.premium || []);
  const unlockedTitle = isPremium30 ? '프리미엄 30일 확장 사주 해석' : '상세 사주 리포트';

  return (
    <LayoutShell>
      <SectionCard eyebrow={unlocked ? 'PREMIUM RESULT' : 'FREE RESULT'} title={`${report.input.name}님의 ${unlocked ? unlockedTitle : '무료 사주 요약'}`} accent>
        <p className="lead">{report.summary}</p>
        <div className="tag-row">
          <span className="tag">강한 기운 {report.metadata.dominantElement}</span>
          <span className="tag">보완 기운 {report.metadata.weakElement}</span>
          <span className="tag">기질 {report.metadata.tone}</span>
          {report.metadata.phase ? <span className="tag">흐름 {report.metadata.phase}</span> : null}
          {report.metadata.timeLabel ? <span className="tag">시간대 {report.metadata.timeLabel}</span> : null}
        </div>
      </SectionCard>

      <SectionCard eyebrow="BASIC READING" title="기본 해석">
        <ul className="bullet-list">
          {report.basic.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </SectionCard>

      <SectionCard eyebrow="TODAY PREVIEW" title="오늘 흐름 미리보기">
        <p className="lead">{report.todayPreview}</p>
      </SectionCard>

      {unlocked ? (
        <>
          <SectionCard eyebrow="PREMIUM UNLOCKED" title={isPremium30 ? '프리미엄 30일 · 가장 긴 확장 해석' : '상세 사주 · 유료 해석이 열렸어요'} accent>
            <p className="lead">
              {isPremium30
                ? '프리미엄 30일은 상세 사주보다 더 길게 구성했습니다. 기본 상세 해석에 더해 장기 흐름과 30일 실천 플랜까지 확장해서 보여줍니다.'
                : '상세 사주 리포트는 무료 요약보다 훨씬 깊게, 성격·연애·재물·직업·건강 중심으로 풀어주는 유료 해석입니다.'}
            </p>
            <ul className="bullet-list">
              {featureList.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </SectionCard>

          {sections.map((section) => (
            <SectionCard key={section.title} eyebrow="PREMIUM DETAIL" title={section.title}>
              <div style={{ display: 'grid', gap: '14px' }}>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph} className="lead" style={{ margin: 0, lineHeight: 1.9 }}>
                    {paragraph}
                  </p>
                ))}
              </div>
              {section.points?.length ? (
                <div style={{ marginTop: '18px' }}>
                  <ul className="bullet-list">
                    {section.points.map((point) => <li key={point}>{point}</li>)}</ul>
                </div>
              ) : null}
            </SectionCard>
          ))}

          <SectionCard eyebrow="SAVE & NEXT" title="저장하고 다시 볼 수 있어요" accent>
            <p className="lead">같은 브라우저에서는 마이페이지에서 최근 해석과 결제 상태를 다시 확인할 수 있습니다.</p>
            <div className="button-row">
              <Link href="/mypage" className="primary-button">마이페이지로 저장 상태 보기</Link>
              {!isPremium30 ? <Link href={`/checkout?product=premium_30d&reportId=${report.id}`} className="ghost-button">프리미엄 30일로 더 길게 보기</Link> : null}
            </div>
          </SectionCard>
        </>
      ) : (
        <SectionCard eyebrow="PREMIUM PAYWALL" title="여기서부터 더 깊은 사주 흐름이 열립니다" accent>
          <p className="lead">상세 사주 리포트는 유료 기본형, 프리미엄 30일은 그보다 더 긴 확장형입니다.</p>
          <ul className="bullet-list blurred">
            {(report.premium30 || report.premium || []).map((item) => <li key={item}>{item}</li>)}
          </ul>
          <div className="button-row">
            <Link href={`/checkout?product=saju_premium_report&reportId=${report.id}`} className="primary-button">상세 사주 보기 · 29,900원</Link>
            <Link href={`/checkout?product=premium_30d&reportId=${report.id}`} className="ghost-button">더 긴 프리미엄 30일 · 55,000원</Link>
          </div>
        </SectionCard>
      )}
    </LayoutShell>
  );
}
