export const T = {
  annotationFont: 'Helvetica, Arial, sans-serif',
  paper: '#FAF8F3', ink: '#111111', lime: '#D8FE5C', grey: '#E9E6DF', mid: '#6B6B6B',
  W: 1920, H: 1080, fps: 30, captionsBottom: 162,
  lin: { vbX: -20, vbY: -20, vbW: 764, vbH: 591 },
  // Lin feet y in viewBox units (BRIEF 4.4)
  linFeet: { '01-arrival': 523, '02-access-preferences': 522, '03-session-choice': 523, '04-compare-programs': 522, '05-elevator-route': 527, '06-quiet-room': 515, '07-transition-time': 502, '08-access-faq': 507, '09-display-text': 515, '10-voiceover': 514, '11-keyboard': 514, '12-language-rtl': 515, '13-captioned-talk': 516, '14-save-researcher': 518, '15-ask-chi': 512, '16-greet-attendee': 512 } as Record<string, number>,
};
// Lin body pivot x (viewBox units) per scene: used to keep her feet on the same spot across pose swaps
  // and as the transform origin for whole-body acting.
export const LIN_PIVOT_X: Record<string, number> = { '01-arrival': 356, '02-access-preferences': 341, '03-session-choice': 337, '04-compare-programs': 132, '05-elevator-route': 373, '06-quiet-room': 262, '07-transition-time': 344, '08-access-faq': 300, '09-display-text': 382, '10-voiceover': 354, '11-keyboard': 398, '12-language-rtl': 257, '13-captioned-talk': 374, '14-save-researcher': 295, '15-ask-chi': 412, '16-greet-attendee': 124 };
export type Box = { x: number; y: number; h: number };
