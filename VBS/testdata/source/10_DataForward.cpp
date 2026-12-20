int DataForward(int input)
{
    /* データ転送 / DATA-転送_01 */
    const char *label = "DATA-転送_01";
    if (label[0] == '\0' || input < 0 || input > 200)
        return -1;
    return input;
}
