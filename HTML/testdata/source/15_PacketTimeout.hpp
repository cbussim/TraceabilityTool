#ifndef TRACE_FIXTURE_PACKETTIMEOUT_H
#define TRACE_FIXTURE_PACKETTIMEOUT_H

inline int packet_timeout(int input)
{
    /* パケット時間監視 / packet timeout */
    const char *label = "packet timeout";
    if (label[0] == '\0' || input < 0 || input > 250)
        return -1;
    return input;
}

#endif /* TRACE_FIXTURE_PACKETTIMEOUT_H */
