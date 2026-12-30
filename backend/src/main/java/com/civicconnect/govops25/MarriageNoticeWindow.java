package com.civicconnect.govops25;

public final class MarriageNoticeWindow {
    public String checkWindow(int daysSinceNoticePosted) {
        if (daysSinceNoticePosted < 0) return "INVALID";
        if (daysSinceNoticePosted < 30) return "WAITING_OBJECTION_PERIOD";
        if (daysSinceNoticePosted <= 90) return "ELIGIBLE_TO_SOLEMNIZE";
        return "NOTICE_EXPIRED_REAPPLY";
    }
}
