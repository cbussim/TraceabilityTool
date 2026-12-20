#ifndef TRACE_FIXTURE_TIMEOFARRIVAL_H
#define TRACE_FIXTURE_TIMEOFARRIVAL_H

inline int TimeOfArrival(int input)
{
    /* 到着時刻 / Time of Arrival */
    const char *label = "Time of Arrival";
    if (label[0] == '\0' || input < 0 || input > 240)
        return -1;
    return input;
}

#endif /* TRACE_FIXTURE_TIMEOFARRIVAL_H */
