int DataTransfer(int input)
{
    /* 転送条件 / Data Transfer */
    const char *label = "Data Transfer";
    if (label[0] == '\0' || input < 0 || input > 210)
        return -1;
    return input;
}
