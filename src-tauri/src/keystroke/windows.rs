use anyhow::anyhow;
use std::mem::{size_of, zeroed};
use winapi::um::winuser::{
    GetAsyncKeyState, SendInput, INPUT, INPUT_KEYBOARD, KEYBDINPUT, KEYEVENTF_KEYUP, VK_CONTROL,
    VK_LWIN, VK_MENU, VK_RWIN, VK_SHIFT,
};

use crate::core::error::Result;

const VK_V: u16 = 0x56;

fn key_input(vk: u16, key_up: bool) -> INPUT {
    let mut input: INPUT = unsafe { zeroed() };
    input.type_ = INPUT_KEYBOARD;
    unsafe {
        *input.u.ki_mut() = KEYBDINPUT {
            wVk: vk,
            wScan: 0,
            dwFlags: if key_up { KEYEVENTF_KEYUP } else { 0 },
            time: 0,
            dwExtraInfo: 0,
        };
    }
    input
}

/// Injects Ctrl+V into the currently focused external window.
/// Releases any physically held Win/Alt/Shift modifiers first so fast Win+V or
/// Shift+Click single-click pastes always arrive as a clean Ctrl+V chord.
pub fn simulate_paste() -> Result<()> {
    let mut inputs: Vec<INPUT> = Vec::with_capacity(8);

    for modifier in [VK_LWIN, VK_RWIN, VK_MENU, VK_SHIFT] {
        let down = unsafe { (GetAsyncKeyState(modifier) as u16 & 0x8000) != 0 };
        if down {
            inputs.push(key_input(modifier as u16, true));
        }
    }

    inputs.push(key_input(VK_CONTROL as u16, false));
    inputs.push(key_input(VK_V, false));
    inputs.push(key_input(VK_V, true));
    inputs.push(key_input(VK_CONTROL as u16, true));

    let sent = unsafe {
        SendInput(
            inputs.len() as u32,
            inputs.as_mut_ptr(),
            size_of::<INPUT>() as i32,
        )
    };
    if sent as usize != inputs.len() {
        return Err(anyhow!("SendInput injected {sent}/{} events", inputs.len()).into());
    }
    Ok(())
}
