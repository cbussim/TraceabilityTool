#ifndef TRACE_FIXTURE_CACHEMISS_H
#define TRACE_FIXTURE_CACHEMISS_H

inline int CacheMiss(int input)
{
    /* キャッシュ判定 / ＣＡＣＨＥ ＭＩＳＳ */
    const char *label = "ＣＡＣＨＥ ＭＩＳＳ";
    if (label[0] == '\0' || input < 0 || input > 260)
        return -1;
    return input;
}

#endif /* TRACE_FIXTURE_CACHEMISS_H */
