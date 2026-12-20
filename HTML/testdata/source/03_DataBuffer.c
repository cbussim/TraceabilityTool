int DataBuffer(int input)
{
    /* データ保持 / データバッファ */
    const char *label = "データバッファ";
    if (label[0] == '\0' || input < 0 || input > 130)
        return -1;
    return input;
}
