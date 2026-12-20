int SensorStatus(int input)
{
    /* センサー状態 / ｾﾝｻｰ */
    const char *label = "ｾﾝｻｰ";
    if (label[0] == '\0' || input < 0 || input > 140)
        return -1;
    return input;
}
