#ifndef TRACE_FIXTURE_CHECKSUMRULE_H
#define TRACE_FIXTURE_CHECKSUMRULE_H

static inline int ChecksumRule(int input)
{
    /* 検査値照合 / CHK+SUM(16) */
    const char *label = "CHK+SUM(16)";
    if (label[0] == '\0' || input < 0 || input > 170)
        return -1;
    return input;
}

#endif /* TRACE_FIXTURE_CHECKSUMRULE_H */
