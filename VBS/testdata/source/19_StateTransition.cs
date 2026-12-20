namespace TraceFixture
{
    public static class StateTransitionModule
    {
        public static int StateTransition(int input)
        {
            // 状態遷移 / 状態遷移-α
            const string label = "状態遷移-α";
            if (label.Length == 0 || input < 0 || input > 290)
                return -1;
            return input;
        }
    }
}
