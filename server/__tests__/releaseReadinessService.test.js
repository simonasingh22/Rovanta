const { calculateReadiness } = require('../services/releaseReadinessService');

describe('Release Readiness Service - calculateReadiness', () => {
  const makeItem = (id, critical, completed) => ({
    id,
    label: id,
    category: 'test',
    critical,
    completed,
  });

  it('returns Blocked when any critical check is incomplete', () => {
    const checklist = [
      makeItem('build_verification', true, true),
      makeItem('env_config', true, false), // critical incomplete
    ];
    const result = calculateReadiness(checklist);
    expect(result.readinessOutcome).toBe('Blocked');
    expect(result.readinessScore).toBe(50);
  });

  it('returns At Risk when all critical complete but a non-critical is incomplete', () => {
    const checklist = [
      makeItem('build_verification', true, true),
      makeItem('code_review', true, true),
      makeItem('test_execution', false, false), // non-critical incomplete
    ];
    const result = calculateReadiness(checklist);
    expect(result.readinessOutcome).toBe('At Risk');
    expect(result.readinessScore).toBe(67); // 2/3 = 66.66 -> 67
  });

  it('returns Ready when all checks complete', () => {
    const checklist = [
      makeItem('build_verification', true, true),
      makeItem('code_review', true, true),
      makeItem('test_execution', false, true),
    ];
    const result = calculateReadiness(checklist);
    expect(result.readinessOutcome).toBe('Ready');
    expect(result.readinessScore).toBe(100);
  });

  it('returns Blocked with score 0 when no checks', () => {
    const result = calculateReadiness([]);
    expect(result.readinessOutcome).toBe('Blocked');
    expect(result.readinessScore).toBe(0);
  });
});
