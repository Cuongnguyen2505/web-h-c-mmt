export interface Lab1Challenge {
  id: string;
  title: string;
  direction: 'send' | 'receive' | 'mapping';
  prompt: string;
  availableItems: { id: string; label: string; sub?: string; color: string }[];
  correctOrder: string[];
  explanation: string;
}

export const LAB1_CHALLENGES: Lab1Challenge[] = [
  {
    id: 'encap-send',
    title: 'Thử thách 1: Quá trình Đóng gói (Encapsulation) ở Bên gửi',
    direction: 'send',
    prompt: 'Sắp xếp đúng thứ tự từ TRÊN (Tầng Ứng dụng) xuống DƯỚI (Tầng Vật lý) khi máy gửi đóng gói một thông điệp HTTP:',
    availableItems: [
      { id: 'frame', label: 'Frame [H2 + Packet + CRC Trailer]', sub: 'Tầng Liên kết dữ liệu (L2)', color: '#F59E0B' },
      { id: 'data', label: 'Data (HTTP GET /index.html)', sub: 'Tầng Ứng dụng (L7)', color: '#A855F7' },
      { id: 'bits', label: 'Bits (Chuỗi xung 0/1)', sub: 'Tầng Vật lý (L1)', color: '#F43F5E' },
      { id: 'packet', label: 'Packet [H3 (IP) + Segment]', sub: 'Tầng Mạng (L3)', color: '#10B981' },
      { id: 'segment', label: 'Segment [H4 (TCP Port) + Data]', sub: 'Tầng Giao vận (L4)', color: '#3B82F6' },
    ],
    correctOrder: ['data', 'segment', 'packet', 'frame', 'bits'],
    explanation:
      'Quá trình Encapsulation luôn đi từ L7 xuống L1: Data → gắn Header TCP tạo Segment [H4] → gắn Header IP tạo Packet [H3] → gắn Header MAC & Trailer CRC tạo Frame [H2+T] → mã hóa thành Bits 0/1 phát ra đường truyền.',
  },
  {
    id: 'decap-recv',
    title: 'Thử thách 2: Quá trình Bóc tách (Decapsulation) ở Bên nhận',
    direction: 'receive',
    prompt: 'Sắp xếp đúng thứ tự xử lý khi Web Server nhận tín hiệu từ cáp quang và đưa dữ liệu lên tiến trình Apache/Nginx:',
    availableItems: [
      { id: 'read-ip', label: 'Kiểm tra Dst IP & gỡ H3', sub: 'L3 → Chuyển giao lên L4', color: '#10B981' },
      { id: 'decode-bits', label: 'Nhận Bits & đồng bộ xung nhịp', sub: 'L1 → Ghép thành Frame', color: '#F43F5E' },
      { id: 'read-tcp', label: 'Đọc Dst Port :80, kiểm tra Seq & gỡ H4', sub: 'L4 → Chuyển lên Socket', color: '#3B82F6' },
      { id: 'app-http', label: 'Đọc thông điệp HTTP GET', sub: 'L7 → Xử lý ứng dụng', color: '#A855F7' },
      { id: 'check-crc', label: 'Kiểm tra Dst MAC, tính CRC-32 & gỡ H2/T', sub: 'L2 → Chuyển gói lên L3', color: '#F59E0B' },
    ],
    correctOrder: ['decode-bits', 'check-crc', 'read-ip', 'read-tcp', 'app-http'],
    explanation:
      'Decapsulation diễn ra ngược lại từ L1 lên L7: Thu Bits (L1) → Kiểm tra MAC & CRC (L2) → Kiểm tra IP đích (L3) → Đọc Port để giao đúng tiến trình (L4) → Đọc HTTP Payload tại ứng dụng (L7).',
  },
  {
    id: 'router-hop',
    title: 'Thử thách 3: Router xử lý gói tin ở tầng trung gian',
    direction: 'send',
    prompt: 'Khi một Frame đi vào cổng eth0 của Router R1 để chuyển tiếp sang mạng khác qua cổng eth1, thứ tự thao tác chính xác là:',
    availableItems: [
      { id: 'new-l2', label: 'Đóng Frame L2 mới (MAC mới + CRC mới)', sub: 'Chuẩn bị đẩy ra eth1', color: '#F59E0B' },
      { id: 'strip-l2', label: 'Bóc Frame L2 cũ & kiểm tra CRC', sub: 'Chỉ xử lý đến L2/L3', color: '#F59E0B' },
      { id: 'lookup', label: 'Đọc Dst IP, giảm TTL (-1), tra Forwarding Table', sub: 'Quyết định Next Hop (L3)', color: '#10B981' },
      { id: 'tx-bits', label: 'Phát chuỗi Bits ra liên kết WAN', sub: 'Tầng Vật lý (L1)', color: '#F43F5E' },
    ],
    correctOrder: ['strip-l2', 'lookup', 'new-l2', 'tx-bits'],
    explanation:
      'Router hoạt động tối đa đến tầng 3 (Network). Nó gỡ L2 cũ, tra IP đích và giảm TTL để tránh lặp vô tận (giữ nguyên L4 và L7!), rồi đóng lại L2 Header/Trailer mới phù hợp với chặng kế tiếp.',
  },
  {
    id: 'osi-top',
    title: 'Thử thách 4: 4 tầng cao nhất trong mô hình OSI',
    direction: 'mapping',
    prompt: 'Sắp xếp đúng thứ tự từ Tầng 7 xuống Tầng 4 trong kiến trúc OSI:',
    availableItems: [
      { id: 'l5', label: 'Session (Phiên)', sub: 'Tầng 5', color: '#818CF8' },
      { id: 'l7', label: 'Application (Ứng dụng)', sub: 'Tầng 7', color: '#A855F7' },
      { id: 'l4', label: 'Transport (Giao vận)', sub: 'Tầng 4', color: '#3B82F6' },
      { id: 'l6', label: 'Presentation (Trình diễn)', sub: 'Tầng 6', color: '#C084FC' },
    ],
    correctOrder: ['l7', 'l6', 'l5', 'l4'],
    explanation:
      'Từ trên xuống dưới theo mô hình OSI: L7 Application → L6 Presentation → L5 Session → L4 Transport (tiếp theo là L3 Network → L2 Data Link → L1 Physical).',
  },
];

export type IpClass = 'A' | 'B' | 'C' | 'D' | 'E';

export interface IpAnalysis {
  ip: string;
  octets: number[];
  binaryOctets: string[];
  ipClass: IpClass;
  defaultMask: string;
  cidr: number;
  networkBits: number;
  hostBits: number;
  networkId: string;
  hostId: string;
  maxHosts: string;
  note: string;
}

export function ipv4ToBinaryOctets(ip: string): string[] | null {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return null;
  const nums = parts.map((p) => Number(p));
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return null;
  return nums.map((n) => n.toString(2).padStart(8, '0'));
}

export function analyzeIpv4(ip: string): IpAnalysis | null {
  const binaryOctets = ipv4ToBinaryOctets(ip);
  if (!binaryOctets) return null;
  const octets = ip.trim().split('.').map(Number);
  const first = octets[0];

  if (first >= 0 && first <= 127) {
    return {
      ip: octets.join('.'),
      octets,
      binaryOctets,
      ipClass: 'A',
      defaultMask: '255.0.0.0',
      cidr: 8,
      networkBits: 8,
      hostBits: 24,
      networkId: `${octets[0]}.0.0.0`,
      hostId: `0.${octets[1]}.${octets[2]}.${octets[3]}`,
      maxHosts: '16,777,214',
      note: 'Bit đầu tiên là 0. Dành cho mạng rất lớn (2^24 − 2 = 16,777,214 host).',
    };
  }
  if (first >= 128 && first <= 191) {
    return {
      ip: octets.join('.'),
      octets,
      binaryOctets,
      ipClass: 'B',
      defaultMask: '255.255.0.0',
      cidr: 16,
      networkBits: 16,
      hostBits: 16,
      networkId: `${octets[0]}.${octets[1]}.0.0`,
      hostId: `0.0.${octets[2]}.${octets[3]}`,
      maxHosts: '65,534',
      note: '2 bit đầu là 10. Dành cho mạng cỡ vừa như trường đại học, doanh nghiệp (2^16 − 2 = 65,534 host).',
    };
  }
  if (first >= 192 && first <= 223) {
    return {
      ip: octets.join('.'),
      octets,
      binaryOctets,
      ipClass: 'C',
      defaultMask: '255.255.255.0',
      cidr: 24,
      networkBits: 24,
      hostBits: 8,
      networkId: `${octets[0]}.${octets[1]}.${octets[2]}.0`,
      hostId: `0.0.0.${octets[3]}`,
      maxHosts: '254',
      note: '3 bit đầu là 110. Phổ biến cho mạng LAN gia đình/văn phòng (2^8 − 2 = 254 host).',
    };
  }
  if (first >= 224 && first <= 239) {
    return {
      ip: octets.join('.'),
      octets,
      binaryOctets,
      ipClass: 'D',
      defaultMask: 'Không áp dụng',
      cidr: 0,
      networkBits: 0,
      hostBits: 0,
      networkId: 'Multicast Group',
      hostId: 'N/A',
      maxHosts: 'N/A (Multicast)',
      note: '4 bit đầu là 1110. Dành riêng cho địa chỉ nhóm Multicast (không chia Net/Host).',
    };
  }
  return {
    ip: octets.join('.'),
    octets,
    binaryOctets,
    ipClass: 'E',
    defaultMask: 'Không áp dụng',
    cidr: 0,
    networkBits: 0,
    hostBits: 0,
    networkId: 'Experimental',
    hostId: 'N/A',
    maxHosts: 'N/A (Dự phòng)',
    note: '4 bit đầu là 1111. Dành cho mục đích nghiên cứu và thử nghiệm tương lai.',
  };
}

export interface Lab2Question {
  id: string;
  ip: string;
  correctClass: IpClass;
  correctNetworkId: string;
  correctMaxHosts: string;
  hostOptions: string[];
  networkOptions: string[];
}

export const LAB2_QUESTIONS: Lab2Question[] = [
  {
    id: 'ip1',
    ip: '192.168.10.45',
    correctClass: 'C',
    correctNetworkId: '192.168.10.0',
    correctMaxHosts: '254',
    hostOptions: ['254', '65,534', '16,777,214', 'N/A (Multicast)'],
    networkOptions: ['192.168.10.0', '192.168.0.0', '192.0.0.0', 'Multicast Group'],
  },
  {
    id: 'ip2',
    ip: '10.24.100.5',
    correctClass: 'A',
    correctNetworkId: '10.0.0.0',
    correctMaxHosts: '16,777,214',
    hostOptions: ['254', '65,534', '16,777,214', '1,022'],
    networkOptions: ['10.24.100.0', '10.24.0.0', '10.0.0.0', '10.24.100.5'],
  },
  {
    id: 'ip3',
    ip: '172.16.42.19',
    correctClass: 'B',
    correctNetworkId: '172.16.0.0',
    correctMaxHosts: '65,534',
    hostOptions: ['254', '65,534', '16,777,214', '126'],
    networkOptions: ['172.16.42.0', '172.16.0.0', '172.0.0.0', '172.16.42.19'],
  },
  {
    id: 'ip4',
    ip: '224.0.0.5',
    correctClass: 'D',
    correctNetworkId: 'Multicast Group',
    correctMaxHosts: 'N/A (Multicast)',
    hostOptions: ['254', '65,534', 'N/A (Multicast)', 'N/A (Dự phòng)'],
    networkOptions: ['224.0.0.0', '224.0.0.5', 'Multicast Group', 'Experimental'],
  },
  {
    id: 'ip5',
    ip: '203.162.4.191',
    correctClass: 'C',
    correctNetworkId: '203.162.4.0',
    correctMaxHosts: '254',
    hostOptions: ['254', '510', '65,534', '16,777,214'],
    networkOptions: ['203.0.0.0', '203.162.0.0', '203.162.4.0', '203.162.4.191'],
  },
  {
    id: 'ip6',
    ip: '240.12.88.1',
    correctClass: 'E',
    correctNetworkId: 'Experimental',
    correctMaxHosts: 'N/A (Dự phòng)',
    hostOptions: ['254', '65,534', 'N/A (Multicast)', 'N/A (Dự phòng)'],
    networkOptions: ['240.0.0.0', '240.12.0.0', 'Multicast Group', 'Experimental'],
  },
];

export interface Lab3Scenario {
  id: number;
  title: string;
  severity: string;
  symptom: string;
  faultType: 'buffer-drop' | 'bus-collision' | 'tcp-video-lag' | 'mtu-block';
  observationHint: string;
  options: { id: string; label: string; isCorrect: boolean; feedback: string }[];
  fixSummary: string;
}

export const LAB3_SCENARIOS: Lab3Scenario[] = [
  {
    id: 0,
    title: 'Sự cố 1: Gói tin bị rớt liên tục tại Router R2',
    severity: 'Nghiêm trọng · L3',
    symptom: 'Lưu lượng gửi từ PC-A đến Server tăng vọt, ống Buffer ở cổng ra Router R2 đầy đỏ 6/6 và nhiều gói tin bị vỡ/văng ra ngoài (Tail-Drop).',
    faultType: 'buffer-drop',
    observationHint: 'Quan sát ống hàng đợi 3D gắn bên phải Router R2: tốc độ gói đi vào vượt xa băng thông đường ra WAN.',
    options: [
      {
        id: 'opt-a',
        label: 'Đổi cáp quang thành cáp đồng trục để giảm tốc độ truyền',
        isCorrect: false,
        feedback: 'Sai! Giảm băng thông đầu ra sẽ khiến bộ đệm càng đầy nhanh hơn và tỷ lệ rớt gói tăng mạnh.',
      },
      {
        id: 'opt-b',
        label: 'Tăng kích thước Buffer / nâng băng thông ra & bật giới hạn tốc độ (Traffic Shaping)',
        isCorrect: true,
        feedback: 'Chính xác! Nâng băng thông cổng ra kết hợp Traffic Shaping / Queue Management giúp cân bằng tốc độ vào-ra, xóa bỏ tình trạng tràn bộ đệm.',
      },
      {
        id: 'opt-c',
        label: 'Tắt kiểm tra địa chỉ MAC ở tầng 2',
        isCorrect: false,
        feedback: 'Sai! Đây là vấn đề hàng đợi ở tầng Mạng (L3), không liên quan đến lọc địa chỉ MAC ở tầng 2.',
      },
      {
        id: 'opt-d',
        label: 'Chuyển sang dùng DNS tĩnh',
        isCorrect: false,
        feedback: 'Sai! DNS chỉ phân giải tên miền thành IP trước khi gửi, không xử lý tắc nghẽn tại Router.',
      },
    ],
    fixSummary: 'Đã bật Traffic Shaping & nâng băng thông WAN: Buffer ổn định mức 2/6, không còn rớt gói!',
  },
  {
    id: 1,
    title: 'Sự cố 2: Hai máy LAN Bus bị đụng độ tín hiệu liên tục',
    severity: 'Cao · L2',
    symptom: 'PC-1 và PC-3 nối chung vào đường trục cáp đồng trục (Bus) cùng phát dữ liệu khiến tia lửa đỏ bùng nổ giữa cáp, tín hiệu JAM tràn toàn mạng.',
    faultType: 'bus-collision',
    observationHint: 'Hai máy chia sẻ chung 1 miền đụng độ (Collision Domain). Quan sát vị trí xung đột giữa đường trục.',
    options: [
      {
        id: 'opt-a',
        label: 'Tăng giá trị TTL trong IP Header lên 255',
        isCorrect: false,
        feedback: 'Sai! TTL chỉ ngăn vòng lặp định tuyến tầng 3, không giải quyết xung đột tín hiệu vật lý tầng 1–2.',
      },
      {
        id: 'opt-b',
        label: 'Thay kiến trúc Bus bằng Star dùng Switch (Full-Duplex) để cô lập miền đụng độ',
        isCorrect: true,
        feedback: 'Chính xác! Switch tạo mỗi cổng là một Collision Domain riêng biệt và chạy song công (Full-Duplex), loại bỏ hoàn toàn đụng độ CSMA/CD.',
      },
      {
        id: 'opt-c',
        label: 'Chuyển ứng dụng từ HTTP sang HTTPS',
        isCorrect: false,
        feedback: 'Sai! Mã hóa TLS không thay đổi cách truy cập đường truyền vật lý.',
      },
      {
        id: 'opt-d',
        label: 'Gửi thêm gói tin ICMP Ping liên tục để ép đường truyền thông suốt',
        isCorrect: false,
        feedback: 'Sai! Gửi thêm gói tin càng làm mật độ Collision tăng cao hơn.',
      },
    ],
    fixSummary: 'Đã nâng cấp lên Switch (Star Full-Duplex): mỗi PC có kênh truyền riêng, không còn Collision!',
  },
  {
    id: 2,
    title: 'Sự cố 3: Ứng dụng Livestream Video bị giật & trễ nặng',
    severity: 'Trung bình · L4',
    symptom: 'Hình ảnh video trực tiếp liên tục đứng hình (freeze) mỗi khi mất 1 gói nhỏ do cơ chế chờ truyền lại & chặn đầu hàng đợi (Head-of-Line Blocking).',
    faultType: 'tcp-video-lag',
    observationHint: 'Nhìn nhãn gói tin đang khựng lại chờ ACK/Retransmission trên luồng truyền Video.',
    options: [
      {
        id: 'opt-a',
        label: 'Chuyển sang dùng UDP (kèm RTP ở tầng ứng dụng) cho luồng Video thời gian thực',
        isCorrect: true,
        feedback: 'Chính xác! Video/Voice thời gian thực ưu tiên độ trễ thấp hơn việc nhận lại khung hình cũ. UDP không bắt tay, không chặn đầu hàng nên luồng phát mượt mà.',
      },
      {
        id: 'opt-b',
        label: 'Giảm kích thước cửa sổ trượt TCP xuống còn 1 gói (Stop-and-Wait)',
        isCorrect: false,
        feedback: 'Sai! Stop-and-Wait làm băng thông sụt giảm nghiêm trọng và tăng độ trễ gấp nhiều lần.',
      },
      {
        id: 'opt-c',
        label: 'Đổi tên miền máy chủ video sang địa chỉ lớp A',
        isCorrect: false,
        feedback: 'Sai! Lớp địa chỉ IP không ảnh hưởng đến hành vi truyền lại của giao thức tầng Giao vận.',
      },
      {
        id: 'opt-d',
        label: 'Bắt buộc bắt tay 3 bước lại sau mỗi khung hình video',
        isCorrect: false,
        feedback: 'Sai! Thiết lập kết nối lại liên tục làm độ trễ tăng vọt không thể chấp nhận.',
      },
    ],
    fixSummary: 'Đã chuyển luồng Video sang UDP/RTP: khung hình chạy liên tục, độ trễ giảm từ 480ms xuống 28ms!',
  },
  {
    id: 3,
    title: 'Sự cố 4: Gói tin 1400B không qua được liên kết WAN MTU 576B',
    severity: 'Cao · L3',
    symptom: 'Gói tin IPv4 kích thước 1400 Byte có cờ DF=1 (Don’t Fragment) khi chạm tới Router R2 nối vào đường truyền WAN MTU 576B bị chặn đứng và báo lỗi ICMP.',
    faultType: 'mtu-block',
    observationHint: 'Nhìn kích thước gói tin (1400B) va vào cổng WAN hẹp (MTU = 576B) và bật đỏ tại Router R2.',
    options: [
      {
        id: 'opt-a',
        label: 'Tắt hoàn toàn kiểm tra CRC-32 ở tầng 2',
        isCorrect: false,
        feedback: 'Sai! CRC kiểm tra lỗi bit, không liên quan đến giới hạn kích thước khung MTU.',
      },
      {
        id: 'opt-b',
        label: 'Tăng số Port đích từ 80 lên 8080',
        isCorrect: false,
        feedback: 'Sai! Số Port thuộc tầng 4, không thay đổi kích thước gói IP.',
      },
      {
        id: 'opt-c',
        label: 'Cho phép phân mảnh IP (bỏ DF=1) hoặc bật Path MTU Discovery / giảm MSS',
        isCorrect: true,
        feedback: 'Chính xác! Tắt cờ DF=1 cho phép Router phân mảnh gói 1400B thành 3 mảnh nhỏ vừa MTU 576B (hoặc dùng PMTUD/MSS Clamping để host gửi gói nhỏ ngay từ đầu).',
      },
      {
        id: 'opt-d',
        label: 'Chuyển thuật toán định tuyến từ OSPF sang RIP',
        isCorrect: false,
        feedback: 'Sai! Đổi thuật toán định tuyến không giải quyết được kích thước gói vượt quá MTU cổng ra.',
      },
    ],
    fixSummary: 'Đã bật IP Fragmentation (DF=0): gói 1400B tách thành 3 mảnh đi mượt qua WAN MTU 576B và hợp nhất tại đích!',
  },
];
