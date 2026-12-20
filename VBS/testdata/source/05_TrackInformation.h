#ifndef TRACE_FIXTURE_TRACKINFORMATION_H
#define TRACE_FIXTURE_TRACKINFORMATION_H

static inline int TrackInformation(int input)
{
    /* 航跡情報管理 / 航跡情報 */
    const char *label = "航跡情報";
    if (label[0] == '\0' || input < 0 || input > 150)
        return -1;
    return input;
}

#endif /* TRACE_FIXTURE_TRACKINFORMATION_H */
