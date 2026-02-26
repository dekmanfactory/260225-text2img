"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function GuidePage() {
    return (
        <main className="min-h-screen bg-[#181818] text-white antialiased">
            {/* Grid pattern */}
            <div
                className="fixed inset-0 opacity-[0.03] pointer-events-none"
                style={{
                    backgroundImage: `linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)`,
                    backgroundSize: "60px 60px",
                }}
            />

            <div className="relative z-10 max-w-3xl mx-auto px-6 py-12">
                {/* Back button */}
                <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-white/80 transition-colors mb-10"
                >
                    <ArrowLeft className="w-4 h-4" />
                    돌아가기
                </Link>

                <h1 className="text-3xl font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
                    사용 가이드
                </h1>
                <p className="text-white/40 mb-12 text-sm">
                    Gemini 3 Pro Image Preview를 활용한 이미지 생성 및 슬라이드 편집 팁
                </p>

                {/* Section: Basic */}
                <section className="mb-12">
                    <h2 className="text-lg font-semibold text-white/90 mb-4 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                        기본 사용법
                    </h2>
                    <div className="space-y-3 text-sm text-white/60 leading-relaxed">
                        <p>1. 우측 상단의 <strong className="text-white/80">Gemini API Key</strong> 버튼을 눌러 API 키를 설정합니다.</p>
                        <p>2. 입력창에 시각화하고 싶은 일정/데이터/이미지 설명을 입력합니다.</p>
                        <p>3. Enter 또는 전송 버튼을 눌러 이미지를 생성합니다.</p>
                        <p>4. 생성된 이미지는 왼쪽 사이드바 갤러리에 자동으로 저장됩니다.</p>
                    </div>
                </section>

                {/* Section: General Prompt Tips */}
                <section className="mb-12">
                    <h2 className="text-lg font-semibold text-white/90 mb-4 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                        효과적인 프롬프트 작성법
                    </h2>
                    <div className="space-y-4">
                        <PromptExample
                            title="구체적으로 묘사하기"
                            bad="고양이 그림"
                            good="해질녘 창가에 앉아 있는 주황색 고양이, 따뜻한 황금빛 조명, 수채화 스타일"
                            tip="색상, 조명, 구도, 스타일 등을 구체적으로 명시하면 더 나은 결과를 얻을 수 있습니다."
                        />
                        <PromptExample
                            title="텍스트 포함 이미지"
                            bad="로고 만들어줘"
                            good="'HELLO' 텍스트가 포함된 미니멀한 로고, 흰 배경, 모던 산세리프 폰트, 파란색 그라디언트"
                            tip="Gemini 3 Pro는 이미지 안에 텍스트를 렌더링하는 능력이 뛰어납니다. 폰트 스타일, 색상, 위치를 명시하세요."
                        />
                        <PromptExample
                            title="슬라이드 텍스트만 수정하기"
                            bad="슬라이드 텍스트 바꿔줘"
                            good="이 슬라이드 이미지에서 제목 텍스트를 '2024 하반기 실적 보고'로, 부제를 '마케팅팀 | 2024.12'로 변경해줘. 나머지 레이아웃, 색상, 배경, 폰트 스타일은 그대로 유지해줘"
                            tip="변경할 텍스트만 정확히 지정하고, '나머지는 그대로 유지'라고 명시하면 레이아웃을 보존한 채 텍스트만 교체할 수 있습니다. 슬라이드 이미지를 첨부한 뒤 프롬프트를 입력하세요."
                        />
                        <PromptExample
                            title="슬라이드 일괄 스타일/디자인 수정"
                            bad="슬라이드 디자인 바꿔줘"
                            good="이 슬라이드의 전체 디자인을 수정해줘. 배경을 진한 네이비(#1a1a2e)로, 제목 폰트 색상을 흰색으로, 강조 색상을 골드(#d4af37)로 변경. 모든 텍스트 내용과 레이아웃 구성은 동일하게 유지하되, 전체 색상 테마만 통일감 있게 바꿔줘"
                            tip="스타일 전이 기능(팔레트 아이콘)과 함께 사용하면 더 효과적입니다. 원하는 디자인의 참조 이미지를 스타일로 첨부하고, 변경할 슬라이드를 이미지로 첨부하면 여러 슬라이드에 동일한 스타일을 일괄 적용할 수 있습니다."
                        />
                    </div>
                </section>

                {/* Section: Visual Analysis/Chart Generation */}
                <section className="mb-12">
                    <h2 className="text-lg font-semibold text-white/90 mb-4 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                        시각적 분석표/차트 생성
                    </h2>
                    <p className="text-sm text-white/50 mb-4 leading-relaxed">
                        프로젝트 보고서에 필요한 시각 자료를 텍스트 프롬프트만으로 생성할 수 있습니다.
                    </p>
                    <div className="space-y-3 text-sm text-white/60 leading-relaxed bg-white/[0.03] border border-white/[0.06] rounded-2xl p-5">
                        <p><strong className="text-white/80">일정표 / 간트 차트:</strong> &quot;다음 프로젝트 일정을 간트 차트 이미지로 만들어줘. 좌측에 Activity 항목, 상단에 월 표시, 색상 블록으로 기간 표시. 1) 현지조사 1~3월 2) 워크숍 4~6월 3) 시범운영 7~9월 4) 성과평가 10~12월. Planned=파랑, Going on=초록, Finished=회색&quot;</p>
                        <p><strong className="text-white/80">완료율 / 진행률 차트:</strong> &quot;프로젝트 완료율 대시보드 이미지. 막대 차트 형태로: 기획 100%, 설계 85%, 개발 60%, 테스트 30%, 배포 0%. 각 막대에 퍼센트 텍스트 표시. 완료된 항목은 초록, 진행중은 파랑, 미착수는 회색. 깔끔한 비즈니스 스타일&quot;</p>
                        <p><strong className="text-white/80">설문/평가 결과 시각화:</strong> &quot;설문 결과를 시각화한 이미지를 만들어줘. 항목: 만족도 4.2/5, 실용성 3.8/5, 접근성 4.5/5, 지속가능성 3.5/5. 수평 막대 차트, 각 항목에 점수 표시, 파란색 톤, 흰 배경&quot;</p>
                        <p><strong className="text-white/80">평가지표 표:</strong> &quot;성과 평가지표 표 이미지. 컬럼: 지표명 / 목표 / 실적 / 달성률. 행: 참여자 수 200명/180명/90%, 교육 만족도 4.0/4.2/105%, 취업 연계 50명/35명/70%. 달성률 100% 이상은 초록, 미만은 주황. 깔끔한 표 디자인&quot;</p>
                        <p><strong className="text-white/80">마인드맵 / 구조도:</strong> &quot;중앙에 &apos;AI 프로젝트 관리&apos;를 배치하고, 주변에 5개 버블: 보고서 생성, 일정 관리, 통계 처리, 설문 분석, PPT 생성. 각 버블은 다른 색상, 연결선 포함. 깔끔한 플랫 디자인, 흰 배경&quot;</p>
                        <p><strong className="text-white/80">워크숍/교육 요약 인포그래픽:</strong> &quot;워크숍 성과 요약 인포그래픽. 참가자 120명, 세션 8개, 만족도 4.3/5, 수료율 95%. 아이콘과 숫자를 크게 배치, 2x2 그리드 레이아웃, 파란색+흰색 톤, 16:9 비율&quot;</p>
                    </div>
                </section>

                {/* Section: Features */}
                <section className="mb-12">
                    <h2 className="text-lg font-semibold text-white/90 mb-4 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                        주요 기능
                    </h2>
                    <div className="grid gap-3">
                        <FeatureCard
                            emoji="📎"
                            title="이미지 첨부 (최대 10장)"
                            desc="기존 이미지를 첨부하여 편집하거나 변형할 수 있습니다. 클립 아이콘을 클릭하거나 이미지를 복사 후 붙여넣기(Ctrl+V)하세요."
                        />
                        <FeatureCard
                            emoji="📁"
                            title="갤러리에서 참조"
                            desc="이전에 생성한 이미지를 직접 참조로 첨부할 수 있습니다. 폴더 아이콘을 클릭하세요."
                        />
                        <FeatureCard
                            emoji="🎨"
                            title="스타일 전이 (최대 3장)"
                            desc="팔레트 아이콘으로 스타일 참조 이미지를 첨부하면, 해당 스타일을 새 이미지에 적용합니다. 기존 보고서 양식의 스타일을 유지하면서 새 데이터를 반영할 때 유용합니다."
                        />
                        <FeatureCard
                            emoji="📐"
                            title="비율 선택"
                            desc="1:1 (정사각형), 16:9 (가로 - 프레젠테이션용), 9:16 (세로), 4:3 (표준), 3:4 (세로형), Free (AI 자동) 중 선택 가능합니다."
                        />
                    </div>
                </section>

                {/* Section: Image Editing */}
                <section className="mb-12">
                    <h2 className="text-lg font-semibold text-white/90 mb-4 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-yellow-400" />
                        이미지 편집 팁
                    </h2>
                    <div className="space-y-3 text-sm text-white/60 leading-relaxed bg-white/[0.03] border border-white/[0.06] rounded-2xl p-5">
                        <p><strong className="text-white/80">텍스트 교체:</strong> 슬라이드를 첨부하고 &quot;제목을 &apos;Q4 성과 리뷰&apos;로 변경해줘. 나머지 디자인은 유지&quot;</p>
                        <p><strong className="text-white/80">색상 테마 변경:</strong> &quot;이 슬라이드의 배경을 다크 네이비, 강조색을 골드로 바꿔줘. 텍스트 내용 유지&quot;</p>
                        <p><strong className="text-white/80">일괄 스타일 적용:</strong> 스타일 참조 이미지를 첨부 + 슬라이드 이미지를 첨부하고 &quot;이 스타일로 통일해줘&quot;</p>
                        <p><strong className="text-white/80">배경 변경:</strong> 이미지를 첨부하고 &quot;배경을 흰색으로 변경해줘&quot;</p>
                        <p><strong className="text-white/80">객체 제거:</strong> &quot;이미지에서 워터마크를 제거해줘&quot;</p>
                    </div>
                </section>

                {/* Section: Useful Prompts */}
                <section className="mb-12">
                    <h2 className="text-lg font-semibold text-white/90 mb-4 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-pink-400" />
                        유용한 프롬프트 모음
                    </h2>
                    <div className="grid gap-2">
                        {[
                            "[슬라이드 첨부] 이 슬라이드에서 제목을 '2025년 1분기 사업계획'으로, 날짜를 '2025.01'로 변경해줘. 레이아웃과 디자인은 그대로 유지",
                            "[슬라이드 첨부 + 스타일 참조] 첨부한 스타일 이미지의 색상 테마와 디자인을 이 슬라이드에 적용해줘. 텍스트 내용은 유지하고 전체 색감과 폰트 스타일만 변경",
                            "[슬라이드 첨부] 이 슬라이드의 배경을 진한 네이비(#1a1a2e)로, 제목 색상을 흰색, 강조색을 골드(#d4af37)로 통일감 있게 변경해줘",
                            "프로젝트 주요 일정 간트 차트. 좌측 Activity 5개 항목, 상단 1~12월, 색상 블록으로 기간 표시, 상태별 색 구분(계획/진행/완료). 비즈니스 보고서 스타일, 16:9",
                            "성과 지표 대시보드 이미지. 참여자 수, 만족도, 수료율, 취업률을 큰 숫자+아이콘으로 2x2 그리드 배치. 각 항목에 전월 대비 증감 화살표 포함. 깔끔한 인포그래픽 스타일",
                            "중앙에 'Project Management'를 배치한 마인드맵. 5개 가지: Planning, Execution, Monitoring, Reporting, Evaluation. 각 가지에 하위 2개 항목. 플랫 디자인, 파스텔 톤",
                        ].map((p, i) => (
                            <div
                                key={i}
                                className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:bg-white/[0.05] transition-colors group"
                            >
                                <span className="text-white/20 text-xs font-mono mt-0.5 flex-shrink-0">{String(i + 1).padStart(2, "0")}</span>
                                <p className="text-sm text-white/50 group-hover:text-white/70 transition-colors leading-relaxed">{p}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Footer */}
                <div className="text-center text-xs text-white/20 pt-8 pb-4 border-t border-white/[0.05]">
                    Powered by Gemini 3 Pro Image Preview
                </div>
            </div>
        </main>
    );
}

function PromptExample({ title, bad, good, tip }: { title: string; bad: string; good: string; tip: string }) {
    return (
        <div className="rounded-2xl bg-white/[0.03] border border-white/[0.06] p-5 space-y-3">
            <h3 className="text-sm font-medium text-white/80">{title}</h3>
            <div className="space-y-2">
                <div className="flex items-start gap-2">
                    <span className="text-red-400/70 text-xs font-medium mt-0.5 flex-shrink-0">BAD</span>
                    <p className="text-sm text-white/40 line-through">{bad}</p>
                </div>
                <div className="flex items-start gap-2">
                    <span className="text-green-400/70 text-xs font-medium mt-0.5 flex-shrink-0">GOOD</span>
                    <p className="text-sm text-white/60">{good}</p>
                </div>
            </div>
            <p className="text-xs text-white/30 leading-relaxed">{tip}</p>
        </div>
    );
}

function FeatureCard({ emoji, title, desc }: { emoji: string; title: string; desc: string }) {
    return (
        <div className="flex items-start gap-4 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.05] transition-colors duration-300">
            <span className="text-xl flex-shrink-0">{emoji}</span>
            <div>
                <p className="text-sm font-medium text-white/80 mb-1">{title}</p>
                <p className="text-xs text-white/40 leading-relaxed">{desc}</p>
            </div>
        </div>
    );
}
