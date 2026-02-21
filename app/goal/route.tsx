// app/goal/route.tsx
import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    // URL 파라미터 받기 (없으면 기본값 설정)
    const goal = searchParams.get('goal') || 'Deadline';
    const startDateStr = searchParams.get('start_date') || '2026-02-22';
    const goalDateStr = searchParams.get('goal_date') || '2026-03-05';

    
    // 해상도 설정
    const width = parseInt(searchParams.get('width') || '1170', 10);
    const height = parseInt(searchParams.get('height') || '2532', 10);
    
    // 커스텀 색상 파라미터 (단축어에서 동적으로 바꿀 수 있게 추가)
    const bgColor = searchParams.get('bg') || '#4d8172';
    const fillColor = searchParams.get('fill') || '#10b981';
    const emptyColor = searchParams.get('empty') || '#3f3f46';
    const textColor = searchParams.get('text') || '#b9c9bb';

    // 날짜 계산
    const start = new Date(startDateStr);
    const end = new Date(goalDateStr);
    const today = new Date();
    
    // 시간 단위 제거하고 날짜만 비교
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    const totalDays = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
    const passedDays = Math.ceil((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    const dDayCount = Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    const dDayString = dDayCount > 0 ? `D-${dDayCount}` : (dDayCount === 0 ? 'D-Day' : `D+${Math.abs(dDayCount)}`);

    // 그리드 박스 배열 생성 (지나간 날짜는 true)
    const boxes = Array.from({ length: totalDays }, (_, i) => i < passedDays);

    // Vercel OG를 사용해 이미지 렌더링 (CSS Flexbox 사용)
    return new ImageResponse(
      (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            height: '100%',
            backgroundColor: bgColor,
            color: textColor,
            fontFamily: 'sans-serif',
          }}
        >


          {/* 타이틀 영역 */}
          <div style={{ display: 'flex', fontSize: 40, fontWeight: 'bold', marginBottom: 40 }}>{goal}</div>
          <div style={{ display: 'flex', fontSize: 40, fontWeight: 'bold', marginBottom: 90 }}>{dDayString}</div>
          

          {/* 진행도 그리드 영역 */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '20px',
              justifyContent: 'center',
              width: '900px', // 화면 너비에 맞게 박스가 줄바꿈되도록 제한
            }}
          >
            {boxes.map((isPassed, i) => (
              <div
                key={i}
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  backgroundColor: isPassed ? fillColor : emptyColor,
                }}
              />
            ))}
            <div style={{ display: 'flex', fontSize: 40, fontWeight: 'bold', opacity: 1, marginTop: 120 }}>
            {startDateStr} ~ {goalDateStr}
          </div>
          </div>
        </div>
      ),
      {
        width,
        height,
      }
    );
  } catch (e) {
    return new Response('이미지 생성 실패', { status: 500 });
  }
}