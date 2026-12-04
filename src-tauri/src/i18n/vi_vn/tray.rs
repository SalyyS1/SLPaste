use crate::i18n::keys::TrayKey as Key;

pub fn label(key: Key) -> &'static str {
    match key {
        Key::Preference => "Cài đặt",
        Key::StartListening => "Bắt đầu theo dõi",
        Key::StopListening => "Tạm dừng theo dõi",
        Key::OpenSourceAddress => "Mã nguồn GitHub",
        Key::CheckForUpdates => "Kiểm tra cập nhật",
        Key::Version => "Phiên bản",
        Key::Relaunch => "Khởi động lại",
        Key::Exit => "Thoát",
    }
}
