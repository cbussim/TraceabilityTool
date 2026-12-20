#ifndef TRACE_FIXTURE_BUFFEROVERFLOW_H
#define TRACE_FIXTURE_BUFFEROVERFLOW_H

inline int BufferOverflow(int input)
{
    /* バッファ上限 / Buffer Overflow */
    const char *label = "Buffer Overflow";
    if (label[0] == '\0' || input < 0 || input > 230)
        return -1;
    return input;
}

#endif /* TRACE_FIXTURE_BUFFEROVERFLOW_H */
