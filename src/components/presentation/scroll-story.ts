export const scrollChapters = [
  { number: "01", label: "MONOLUGAR", title: "Antes da primeira volta.", text: "Cada detalhe começa no mundo virtual. Um monolugar completo, explorado de todos os ângulos.", fact: "GÉMEO DIGITAL / ESCALA 1:1" },
  { number: "02", label: "AERODINÂMICA", title: "O ar também conta.", text: "As asas e o fundo moldam o fluxo de ar. A simulação revela o que os olhos não conseguem ver.", fact: "CFD / VISUALIZAÇÃO DO FLUXO" },
  { number: "03", label: "PILOTO", title: "No centro da decisão.", text: "Dentro do habitáculo, cada comando liga o piloto ao monolugar. Preparar, repetir, aperfeiçoar.", fact: "DRIVER-IN-THE-LOOP / RESPOSTA EM TEMPO REAL" },
  { number: "04", label: "ENGENHARIA", title: "Uma visão completa.", text: "Da primeira ideia à pista, o modelo digital liga aerodinâmica, desempenho e trabalho de equipa.", fact: "DO VIRTUAL / PARA A PISTA" },
] as const;

export const clampProgress = (value: number) => Math.max(0, Math.min(1, value));
export function sceneProgress(introduction: number, exploration: number) {
  return clampProgress(introduction) * 0.12 + clampProgress(exploration) * 0.88;
}
export function modelRotation(progress: number) {
  return -Math.PI * 0.18 + clampProgress(progress) * Math.PI * 0.65;
}
export function storyProgress(top: number, height: number, viewport: number) {
  return clampProgress(-top / Math.max(1, height - viewport));
}
export function chapterAt(progress: number) {
  return Math.min(scrollChapters.length - 1, Math.floor(clampProgress(progress) * scrollChapters.length));
}
export const easeCamera = (value: number) => {
  const t = clampProgress(value);
  return t * t * (3 - 2 * t);
};

export type CameraKey = { at: number; position: [number, number, number]; look: [number, number, number] };
export const cameraKeys: CameraKey[] = [
  { at: 0, position: [7.4, 3.5, 9.2], look: [0, 0.5, 0] },
  { at: 0.24, position: [2.2, 2.1, 9], look: [0, 0.55, 0] },
  { at: 0.47, position: [-2.8, 1.7, 7.8], look: [0, 0.55, 0] },
  { at: 0.67, position: [-3.6, 2.8, 4.1], look: [-0.5, 0.65, 0] },
  { at: 0.86, position: [0.3, 9.5, 2.3], look: [0, 0.25, 0] },
  { at: 1, position: [5.8, 4.5, 8.4], look: [0, 0.5, 0] },
];