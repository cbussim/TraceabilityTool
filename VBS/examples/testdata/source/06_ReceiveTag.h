#ifndef TRACE_FIXTURE_RECEIVETAG_H
#define TRACE_FIXTURE_RECEIVETAG_H

static inline int ReceiveTag(int input)
{
    /* 受信識別子 / ＡＢＣ-123/受信#01 */
    const char *label = "ＡＢＣ-123/受信#01";
    if (label[0] == '\0' || input < 0 || input > 160)
        return -1;
    return input;
}

#endif /* TRACE_FIXTURE_RECEIVETAG_H */
