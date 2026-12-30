import { describe, expect, it } from 'vitest';
import { checkMarriageNoticeWindow } from '../../services/govops25/marriage-notice-window';

describe('checkMarriageNoticeWindow', () => {
  it('gates solemnization strictly inside 30..90 day notice period', () => {
    expect(checkMarriageNoticeWindow(15)).toBe('WAITING_OBJECTION_PERIOD');
    expect(checkMarriageNoticeWindow(45)).toBe('ELIGIBLE_TO_SOLEMNIZE');
    expect(checkMarriageNoticeWindow(95)).toBe('NOTICE_EXPIRED_REAPPLY');
  });
});
