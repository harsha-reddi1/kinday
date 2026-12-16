-- Allow authenticated users to create a new family
CREATE POLICY "kd_families_insert" ON public.kd_families
FOR INSERT TO authenticated
WITH CHECK (true);

-- Atomic reward redemption RPC (prevents negative star balances)
CREATE OR REPLACE FUNCTION public.kd_redeem_reward(
    p_reward_id UUID,
    p_child_id UUID
)
RETURNS JSONB AS $$
DECLARE
    v_reward RECORD;
    v_current_balance INT := 0;
    v_new_balance INT := 0;
BEGIN
    SELECT * INTO v_reward FROM public.kd_rewards
    WHERE id = p_reward_id AND is_active = true;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Reward not found or inactive';
    END IF;

    SELECT COALESCE(balance_after, 0) INTO v_current_balance
    FROM public.kd_star_ledger
    WHERE child_id = p_child_id
    ORDER BY created_at DESC LIMIT 1;

    IF v_current_balance < v_reward.star_cost THEN
        RETURN jsonb_build_object(
            'success', false,
            'message', 'Not enough stars',
            'current_balance', v_current_balance,
            'required', v_reward.star_cost
        );
    END IF;

    v_new_balance := v_current_balance - v_reward.star_cost;

    INSERT INTO public.kd_star_ledger (
        child_id,
        amount,
        balance_after,
        transaction_type,
        reference_id,
        note
    ) VALUES (
        v_child_id,
        -v_reward.star_cost,
        v_new_balance,
        'reward_redeemed',
        v_reward.id,
        'Redeemed reward: ' || v_reward.title
    );

    RETURN jsonb_build_object(
        'success', true,
        'new_balance', v_new_balance,
        'stars_spent', v_reward.star_cost
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
