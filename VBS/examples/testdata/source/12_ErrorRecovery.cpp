int ErrorRecovery(int input)
{
    /* 異常復旧 / error recovery */
    const char *label = "error recovery";
    if (label[0] == '\0' || input < 0 || input > 220)
        return -1;
    return input;
}
