#ifndef TRACE_FIXTURE_IOADDRESS_H
#define TRACE_FIXTURE_IOADDRESS_H

static inline int IoAddress(int input)
{
    /* 入出力識別子 / I/O[RX] */
    const char *label = "I/O[RX]";
    if (label[0] == '\0' || input < 0 || input > 180)
        return -1;
    return input;
}

#endif /* TRACE_FIXTURE_IOADDRESS_H */
