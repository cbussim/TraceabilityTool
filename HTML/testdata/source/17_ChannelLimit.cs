namespace TraceFixture
{
    public static class ChannelLimitModule
    {
        public static int ChannelLimit(int input)
        {
            // チャネル上限 / RX 1200
            const string label = "RX 1200";
            if (label.Length == 0 || input < 0 || input > 270)
                return -1;
            return input;
        }
    }
}
