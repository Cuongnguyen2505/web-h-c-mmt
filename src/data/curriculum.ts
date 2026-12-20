import { LayerId, LayerMeta, ModuleId, ModuleMeta } from '../types/network';

export const LAYER_COLORS: Record<LayerId, string> = {
  L7: '#A855F7',
  L6: '#C084FC',
  L5: '#818CF8',
  L4: '#3B82F6',
  L3: '#10B981',
  L2: '#F59E0B',
  L1: '#F43F5E',
};

export const OSI_LAYERS: LayerMeta[] = [
  {
    id: 'L7',
    num: 7,
    nameEn: 'Application',
    nameVi: 'Tầng Ứng dụng',
    pdu: 'Data',
    color: '#A855F7',
    protocols: 'HTTP, HTTPS, DNS, FTP, SMTP',
    role: 'Giao diện trực tiếp với ứng dụng người dùng, tạo thông điệp dữ liệu gốc.',
  },
  {
    id: 'L6',
    num: 6,
    nameEn: 'Presentation',
    nameVi: 'Tầng Trình diễn',
    pdu: 'Data',
    color: '#C084FC',
    protocols: 'TLS/SSL, JPEG, UTF-8, GZIP',
    role: 'Mã hóa, giải mã, nén và chuyển đổi định dạng dữ liệu.',
  },
  {
    id: 'L5',
    num: 5,
    nameEn: 'Session',
    nameVi: 'Tầng Phiên',
    pdu: 'Data',
    color: '#818CF8',
    protocols: 'NetBIOS, RPC, SIP, Sockets',
    role: 'Thiết lập, duy trì và đồng bộ phiên giao tiếp giữa hai tiến trình.',
  },
  {
    id: 'L4',
    num: 4,
    nameEn: 'Transport',
    nameVi: 'Tầng Giao vận',
    pdu: 'Segment / Datagram',
    color: '#3B82F6',
    protocols: 'TCP, UDP',
    role: 'Truyền dữ liệu đầu-cuối (end-to-end) theo Port, kiểm soát lỗi và luồng.',
  },
  {
    id: 'L3',
    num: 3,
    nameEn: 'Network',
    nameVi: 'Tầng Mạng',
    pdu: 'Packet',
    color: '#10B981',
    protocols: 'IPv4, IPv6, ICMP, OSPF, RIP',
    role: 'Định địa chỉ logic IP, chọn đường đi (Routing) và chuyển tiếp (Forwarding).',
  },
  {
    id: 'L2',
    num: 2,
    nameEn: 'Data Link',
    nameVi: 'Tầng Liên kết dữ liệu',
    pdu: 'Frame',
    color: '#F59E0B',
    protocols: 'Ethernet, Wi-Fi (802.11), PPP',
    role: 'Đóng khung Frame, địa chỉ vật lý MAC, kiểm tra lỗi CRC và truy cập môi trường.',
  },
  {
    id: 'L1',
    num: 1,
    nameEn: 'Physical',
    nameVi: 'Tầng Vật lý',
    pdu: 'Bits (0/1)',
    color: '#F43F5E',
    protocols: 'Cáp đồng, Cáp quang, Sóng vô tuyến',
    role: 'Chuyển đổi Frame thành tín hiệu điện, ánh sáng hoặc sóng vô tuyến để truyền đi.',
  },
];

export const TCPIP_LAYERS: LayerMeta[] = [
  {
    id: 'L7',
    num: 4,
    nameEn: 'Application',
    nameVi: 'Tầng Ứng dụng (L5–L7)',
    pdu: 'Message / Data',
    color: '#A855F7',
    protocols: 'HTTP, DNS, TLS, SMTP, SSH',
    role: 'Gộp 3 tầng trên của OSI: xử lý dữ liệu ứng dụng, mã hóa và quản lý phiên.',
  },
  {
    id: 'L4',
    num: 3,
    nameEn: 'Transport',
    nameVi: 'Tầng Giao vận',
    pdu: 'Segment / Datagram',
    color: '#3B82F6',
    protocols: 'TCP, UDP',
    role: 'Gắn Header H4 (Src/Dst Port, Seq/ACK, Checksum) đảm bảo giao tiếp giữa các tiến trình.',
  },
  {
    id: 'L3',
    num: 2,
    nameEn: 'Internet (Network)',
    nameVi: 'Tầng Mạng (Internet)',
    pdu: 'Packet',
    color: '#10B981',
    protocols: 'IPv4, IPv6, ICMP, OSPF, RIP',
    role: 'Gắn Header H3 (Src/Dst IP, TTL, Offset) để định tuyến xuyên qua nhiều mạng.',
  },
  {
    id: 'L2',
    num: 1,
    nameEn: 'Network Access',
    nameVi: 'Truy cập mạng (L1+L2)',
    pdu: 'Frame → Bits',
    color: '#F59E0B',
    protocols: 'Ethernet, Wi-Fi, CRC-32, PHY',
    role: 'Gắn Header H2 (MAC) + Trailer (CRC) và phát chuỗi Bit 0/1 ra đường truyền vật lý.',
  },
];

export const MODULES_META: Record<ModuleId, ModuleMeta> = {
  1: {
    id: 1,
    shortTitle: 'Kiến trúc & Đóng gói',
    navSubtitle: 'OSI 7 tầng vs TCP/IP',
    title: 'Kiến trúc phân tầng & Quá trình Đóng gói (Encapsulation)',
    accentColor: '#A855F7',
    primaryLayer: 'L7',
    summary:
      'Dữ liệu đi từ ứng dụng xuống tầng vật lý được bọc thêm từng lớp Header/Trailer (Encapsulation). Switch chỉ bóc đến L2 (MAC), Router bóc đến L3 (IP) rồi đóng khung L2 mới, và bên nhận bóc ngược lên L7 (Decapsulation).',
    keyPoints: [
      'Encapsulation: Data → Segment [H4] → Packet [H3] → Frame [H2+Trailer] → Bits',
      'Switch tầng 2: Đọc Dst MAC để chuyển tiếp nội bộ LAN, giữ nguyên Header L3/L4/L7.',
      'Router tầng 3: Gỡ Frame L2 cũ, giảm TTL (-1), tra bảng định tuyến IP và đóng Frame L2 mới.',
      'So sánh OSI 7 tầng với TCP/IP 4 tầng (gộp L5–L7 thành Application, L1–L2 thành Network Access).',
    ],
    faultLabel: 'CRC / TTL=0',
    cameraPosition: [0, 6.4, 21.4],
    cameraTarget: [0, 1.9, 0],
  },
  2: {
    id: 2,
    shortTitle: 'Ứng dụng & Định danh',
    navSubtitle: 'DNS · HTTP · Socket',
    title: 'Tầng Ứng dụng & Định danh (DNS, HTTP, Socket)',
    accentColor: '#A855F7',
    primaryLayer: 'L7',
    summary:
      'Trước khi gửi yêu cầu HTTP, trình duyệt phải phân giải tên miền thành địa chỉ IP thông qua cây DNS phân cấp (Local → Root → TLD → Authoritative), sau đó ghép cặp IP + Port để tạo Socket kết nối tới tiến trình Web Server.',
    keyPoints: [
      'Định danh đa tầng: Domain Name → IP Address → Port Number → Socket.',
      'Truy vấn DNS đệ quy tại Local DNS và truy vấn lặp qua Root (.), TLD (.vn/.com), Authoritative.',
      'HTTP sử dụng Port 80 (TCP), HTTPS sử dụng Port 443 (TCP + TLS).',
      'Client sử dụng Ephemeral Port ngẫu nhiên (ví dụ :54321) để phân biệt nhiều tab trình duyệt.',
    ],
    faultLabel: 'DNS Timeout',
    cameraPosition: [0, 8.4, 18.8],
    cameraTarget: [0, 0.4, -0.3],
  },
  3: {
    id: 3,
    shortTitle: 'Giao vận TCP vs UDP',
    navSubtitle: 'Handshake · Sliding Window',
    title: 'Tầng Giao vận (TCP vs UDP & Truyền tin cậy)',
    accentColor: '#3B82F6',
    primaryLayer: 'L4',
    summary:
      'TCP là giao thức hướng nối, tin cậy: bắt tay 3 bước, đánh số Seq/ACK, cửa sổ trượt (Go-Back-N / Selective Repeat) và kiểm soát tắc nghẽn (Slow Start & AIMD). UDP nhẹ, không hướng nối, ưu tiên tốc độ thời gian thực.',
    keyPoints: [
      'TCP 3-Way Handshake: SYN → SYN-ACK → ACK trước khi truyền dữ liệu thực.',
      'Go-Back-N (GBN): Mất gói k thì gửi lại từ k trở đi. Selective Repeat (SR): Chỉ gửi lại đúng gói mất.',
      'Congestion Control: Slow Start tăng cwnd gấp đôi mỗi RTT, AIMD tăng +1, khi mất gói giảm ssthresh = cwnd/2.',
      'UDP Header chỉ 8 byte (Src Port, Dst Port, Length, Checksum) — không bắt tay, không truyền lại.',
    ],
    faultLabel: 'Mất gói',
    cameraPosition: [0, 6.2, 18.6],
    cameraTarget: [0, 0.8, 0],
  },
  4: {
    id: 4,
    shortTitle: 'Định tuyến & Tầng Mạng',
    navSubtitle: 'OSPF/RIP · Buffer · MTU',
    title: 'Tầng Mạng (Routing, Router Queue & Fragmentation)',
    accentColor: '#10B981',
    primaryLayer: 'L3',
    summary:
      'Router kết hợp thuật toán định tuyến (OSPF/Dijkstra theo chi phí hoặc RIP theo số bước nhảy) để lập Forwarding Table. Khi gói tin vượt băng thông, bộ đệm hàng đợi bị tràn gây rớt gói; khi kích thước gói > MTU, Router phải phân mảnh IP.',
    keyPoints: [
      'OSPF (Link-State / Dijkstra): Chọn đường có tổng chi phí (metric) nhỏ nhất.',
      'RIP (Distance-Vector): Chọn đường có ít bước nhảy (hop count) nhất — có thể khác OSPF!',
      'Router Queuing: Khi tốc độ đến > tốc độ ra, Buffer đầy dẫn tới hiện tượng Tail-Drop (rớt gói).',
      'IP Fragmentation: Gói 1500B qua liên kết MTU 576B tách làm 3 mảnh với Offset (đơn vị 8B) và cờ MF.',
    ],
    faultLabel: 'Quá tải / MTU',
    cameraPosition: [0, 9.6, 17.4],
    cameraTarget: [0, 0.1, 0],
  },
  5: {
    id: 5,
    shortTitle: 'Liên kết & Topo Vật lý',
    navSubtitle: 'Bus/Star/Ring · CSMA/CD',
    title: 'Tầng Liên kết dữ liệu & Topo Vật lý',
    accentColor: '#F59E0B',
    primaryLayer: 'L2',
    summary:
      'Khám phá 4 Topo vật lý (Bus, Star, Ring, Mesh) và 3 môi trường truyền (cáp đồng, cáp quang, vô tuyến). Tìm hiểu cách Ethernet xử lý đụng độ bằng CSMA/CD và cách Trailer CRC-32 phát hiện lỗi bit.',
    keyPoints: [
      'Bus chia sẻ chung môi trường dễ xảy ra Collision; Star/Switch cô lập miền đụng độ.',
      'CSMA/CD: Nghe đường truyền → phát hiện đụng độ → gửi tín hiệu Jam → Backoff ngẫu nhiên → gửi lại.',
      'CRC-32: Tính toán đa thức kiểm tra ở cuối Frame; nếu lật 1 bit giữa đường, CRC sai và Frame bị hủy.',
      'Cáp đồng truyền xung điện, cáp quang truyền tia sáng (tốc độ cao, miễn nhiễu điện từ), vô tuyến phát sóng RF.',
    ],
    faultLabel: 'Đụng độ / Lật bit',
    cameraPosition: [0, 8.2, 18.0],
    cameraTarget: [0, 0.2, 0.4],
  },
};

export const DOMAIN_PRESETS: Record<string, string> = {
  'soict.hust.edu.vn': '203.162.4.191',
  'lms.hust.edu.vn': '203.162.4.198',
  'netverse.edu.vn': '103.142.26.88',
  'github.com': '140.82.121.4',
};

export function resolveDomainIp(domain: string): string {
  const clean = domain.trim().toLowerCase();
  if (DOMAIN_PRESETS[clean]) return DOMAIN_PRESETS[clean];
  // Deterministic IP from domain hash so any custom domain gets a realistic IPv4
  let hash = 0;
  for (let i = 0; i < clean.length; i++) {
    hash = (hash * 31 + clean.charCodeAt(i)) % 9973;
  }
  const b2 = (hash % 180) + 20;
  const b3 = ((hash >> 3) % 240) + 1;
  const b4 = ((hash >> 5) % 220) + 10;
  return `172.${b2}.${b3}.${b4}`;
}

export function extractTld(domain: string): string {
  const parts = domain.trim().toLowerCase().split('.').filter(Boolean);
  if (parts.length === 0) return '.vn';
  return `.${parts[parts.length - 1]}`;
}
