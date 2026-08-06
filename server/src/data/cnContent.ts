export function getCnContent(topicTitle: string, moduleTitle: string): string {
  const contentMap: Record<string, string> = {
    // Module 1
    "What is Network?": `
      <h2>⚡ What is a Computer Network?</h2>
      <p>A <strong>Computer Network</strong> is a set of computers or devices connected together for the purpose of sharing resources (like printers, servers, or the Internet) and exchanging data. The devices can be connected via wired media (copper cables, fiber optics) or wireless media (Wi-Fi, Cellular).</p>
      <h3>🎯 Key Characteristics</h3>
      <ul>
        <li><strong>Resource Sharing:</strong> Enables sharing of hardware (printers) and software (databases).</li>
        <li><strong>Communication:</strong> Facilitates fast and reliable data transfer (emails, video calls).</li>
        <li><strong>Scalability:</strong> Networks can be easily expanded by adding new nodes.</li>
        <li><strong>Reliability:</strong> Networks can provide redundancy; if one link fails, alternative paths can be used.</li>
      </ul>
      <h3>💡 Real-World Analogy</h3>
      <p>Think of a computer network like a city's road system. The computers are the houses, the routers are the intersections, the data packets are the cars, and the cables/Wi-Fi are the roads. They all work together to get "traffic" (data) from point A to point B.</p>
    `,
    "Types of Networks (LAN, MAN, WAN, PAN)": `
      <h2>⚡ Types of Networks</h2>
      <p>Networks are classified based on their geographical span and purpose.</p>
      <table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%; margin: 16px 0;">
        <thead style="background-color: rgba(255, 255, 255, 0.08); text-align: left;">
          <tr><th>Type</th><th>Name</th><th>Range</th><th>Example</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>PAN</strong></td><td>Personal Area Network</td><td>~10 Meters</td><td>Bluetooth devices, smartwatches connected to a phone.</td></tr>
          <tr><td><strong>LAN</strong></td><td>Local Area Network</td><td>~1 Kilometer</td><td>Home Wi-Fi, Office building, School campus.</td></tr>
          <tr><td><strong>MAN</strong></td><td>Metropolitan Area Network</td><td>~50 Kilometers</td><td>City-wide cable television network or municipal Wi-Fi.</td></tr>
          <tr><td><strong>WAN</strong></td><td>Wide Area Network</td><td>Global</td><td>The Internet, connecting countries and continents.</td></tr>
        </tbody>
      </table>
      <h3>🎯 Key Takeaways</h3>
      <p>LANs offer high speeds and low errors (since they are local). WANs have higher latency and rely on public transmission systems (ISPs) to connect distant LANs.</p>
    `,
    "Network Topologies (Bus, Star, Ring, Mesh, Tree)": `
      <h2>⚡ Network Topologies</h2>
      <p><strong>Network Topology</strong> refers to the physical or logical arrangement of nodes (devices) in a network.</p>
      <ul>
        <li><strong>Bus Topology:</strong> All devices share a single central cable (the bus). Easy to install but if the main cable fails, the entire network goes down.</li>
        <li><strong>Star Topology:</strong> All devices connect to a central hub or switch. If one cable fails, only that node is affected. If the central hub fails, the network goes down. (Most common in LANs).</li>
        <li><strong>Ring Topology:</strong> Devices are connected in a closed loop. Data travels in one direction. A single break can disrupt the entire network (unless dual-ring is used).</li>
        <li><strong>Mesh Topology:</strong> Every device is connected to every other device. Highly reliable and fault-tolerant, but very expensive and complex to wire.</li>
        <li><strong>Tree Topology:</strong> A hierarchical combination of Star and Bus topologies, commonly used in large networks.</li>
      </ul>
    `,
    
    // Module 2: OSI Model
    "Physical Layer": `
      <h2>⚡ Physical Layer (Layer 1)</h2>
      <p>The <strong>Physical Layer</strong> is the lowest layer of the OSI model. It is responsible for the actual physical connection between devices and the transmission of raw unstructured data bits (0s and 1s) over a communication medium.</p>
      <h3>🎯 Key Responsibilities</h3>
      <ul>
        <li><strong>Bit Synchronization:</strong> Provides synchronization of the bits using a clock.</li>
        <li><strong>Bit Rate Control:</strong> Determines the transmission rate (bits per second).</li>
        <li><strong>Physical Topologies & Line Configuration:</strong> Determines how devices are arranged and connected (point-to-point or multipoint).</li>
        <li><strong>Transmission Modes:</strong> Defines Simplex, Half-Duplex, or Full-Duplex communication.</li>
      </ul>
      <p><strong>Hardware Devices:</strong> Hubs, Repeaters, Cables, Connectors.</p>
    `,
    "Data Link Layer": `
      <h2>⚡ Data Link Layer (Layer 2)</h2>
      <p>The <strong>Data Link Layer (DLL)</strong> is responsible for the node-to-node delivery of data. It takes raw bits from the Physical Layer and packages them into logical frames.</p>
      <h3>🎯 Sub-layers</h3>
      <ol>
        <li><strong>Logical Link Control (LLC):</strong> Identifies network protocols, performs error checking, and synchronizes frames.</li>
        <li><strong>Media Access Control (MAC):</strong> Determines how data is transmitted over the physical medium and handles physical addressing (MAC addresses).</li>
      </ol>
      <h3>🎯 Key Responsibilities</h3>
      <ul>
        <li><strong>Framing:</strong> Divides the stream of bits into manageable data units called Frames.</li>
        <li><strong>Physical Addressing:</strong> Adds the sender and receiver MAC addresses to the header.</li>
        <li><strong>Error Control:</strong> Detects and retransmits damaged or lost frames (using CRC).</li>
        <li><strong>Flow Control:</strong> Prevents a fast sender from overwhelming a slow receiver.</li>
        <li><strong>Access Control:</strong> Determines which device has control over the link at any given time (e.g., CSMA/CD).</li>
      </ul>
      <p><strong>Hardware Devices:</strong> Switches, Bridges, NICs.</p>
    `,
    "Network Layer": `
      <h2>⚡ Network Layer (Layer 3)</h2>
      <p>The <strong>Network Layer</strong> handles the transmission of data from one host to another located in different networks. It handles logical addressing (IP addresses) and routing.</p>
      <h3>🎯 Key Responsibilities</h3>
      <ul>
        <li><strong>Logical Addressing:</strong> Adds Source and Destination IP addresses to the packet header, enabling global identification.</li>
        <li><strong>Routing:</strong> Determines the best optimal path for a packet to reach its destination using routing protocols (OSPF, BGP, etc.).</li>
        <li><strong>Fragmentation:</strong> Divides larger packets into smaller fragments if they exceed the Maximum Transmission Unit (MTU) of the network link.</li>
      </ul>
      <p><strong>Protocol & Devices:</strong> IPv4, IPv6, ICMP, IPSec. Devices include Routers and Layer 3 Switches.</p>
    `,
    "Transport Layer": `
      <h2>⚡ Transport Layer (Layer 4)</h2>
      <p>The <strong>Transport Layer</strong> provides end-to-end, process-to-process communication. It ensures that the entire message arrives intact and in order.</p>
      <h3>🎯 Key Responsibilities</h3>
      <ul>
        <li><strong>Segmentation and Reassembly:</strong> Divides data from the Session layer into segments and reassembles them at the destination.</li>
        <li><strong>Port Addressing:</strong> Uses Port Numbers to ensure data is delivered to the correct specific application (e.g., Port 80 for HTTP).</li>
        <li><strong>Connection Control:</strong> Manages connection-oriented (TCP) or connectionless (UDP) delivery.</li>
        <li><strong>Flow & Error Control:</strong> Ensures reliable delivery (in TCP) through acknowledgments and retransmissions.</li>
      </ul>
    `,
    "Session Layer": `
      <h2>⚡ Session Layer (Layer 5)</h2>
      <p>The <strong>Session Layer</strong> establishes, maintains, and terminates communication sessions between two computers. It essentially acts as the network dialog controller.</p>
      <h3>🎯 Key Responsibilities</h3>
      <ul>
        <li><strong>Dialog Control:</strong> Allows two systems to enter into a dialog in either half-duplex or full-duplex mode.</li>
        <li><strong>Synchronization (Checkpoints):</strong> Adds checkpoints into a data stream. For example, if a system is sending a 1000-page file, it can add checkpoints every 100 pages. If a crash happens at page 523, the system only needs to retransmit from page 501.</li>
      </ul>
      <p><strong>Examples:</strong> RPC (Remote Procedure Call), NetBIOS.</p>
    `,
    "Presentation Layer": `
      <h2>⚡ Presentation Layer (Layer 6)</h2>
      <p>The <strong>Presentation Layer</strong> acts as the network's translator. It ensures that the data sent by the application layer of one system is readable by the application layer of another system.</p>
      <h3>🎯 Key Responsibilities</h3>
      <ul>
        <li><strong>Translation:</strong> Translates data into a common format (e.g., ASCII to EBCDIC).</li>
        <li><strong>Encryption & Decryption:</strong> Encrypts data for security (e.g., SSL/TLS) and decrypts it at the receiver end.</li>
        <li><strong>Compression:</strong> Reduces the number of bits to be transmitted, heavily used for multimedia (video, audio).</li>
      </ul>
      <p><strong>Formats handled:</strong> JPEG, MPEG, GIF, SSL/TLS encryption protocols.</p>
    `,
    "Application Layer": `
      <h2>⚡ Application Layer (Layer 7)</h2>
      <p>The <strong>Application Layer</strong> is the top layer and provides network services directly to the end-user's software applications (like web browsers or email clients).</p>
      <h3>🎯 Key Responsibilities</h3>
      <ul>
        <li><strong>Network Virtual Terminal:</strong> Allows a user to log on to a remote host.</li>
        <li><strong>File Transfer, Access, and Management (FTAM):</strong> Allows a user to access, retrieve, and manage files on a remote computer.</li>
        <li><strong>Mail Services:</strong> Provides the basis for email forwarding and storage.</li>
        <li><strong>Directory Services:</strong> Provides distributed database sources and access for global information about various objects and services (e.g., DNS).</li>
      </ul>
      <p><strong>Protocols:</strong> HTTP, HTTPS, FTP, SMTP, DNS, DHCP.</p>
    `,
    "Responsibilities of Every OSI Layer": `
      <h2>⚡ OSI Model Summary</h2>
      <p>The OSI (Open Systems Interconnection) model breaks network communication down into 7 conceptual layers.</p>
      <table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%;">
        <thead style="background-color: rgba(255, 255, 255, 0.08); text-align: left;">
          <tr><th>Layer</th><th>Name</th><th>PDU (Data Unit)</th><th>Main Responsibility</th></tr>
        </thead>
        <tbody>
          <tr><td>7</td><td>Application</td><td>Data</td><td>User interface, HTTP, FTP, SMTP</td></tr>
          <tr><td>6</td><td>Presentation</td><td>Data</td><td>Encryption, Compression, Translation</td></tr>
          <tr><td>5</td><td>Session</td><td>Data</td><td>Establishes and manages sessions, Checkpoints</td></tr>
          <tr><td>4</td><td>Transport</td><td>Segment (TCP) / Datagram (UDP)</td><td>End-to-end delivery, Port numbers, Reliability</td></tr>
          <tr><td>3</td><td>Network</td><td>Packet</td><td>Routing, Logical IP Addressing</td></tr>
          <tr><td>2</td><td>Data Link</td><td>Frame</td><td>Node-to-node delivery, MAC Addressing, Error detection</td></tr>
          <tr><td>1</td><td>Physical</td><td>Bit</td><td>Raw bit transmission, Cables, Hubs, Signals</td></tr>
        </tbody>
      </table>
    `,
    
    // Module 4 & 5: IP Addressing & Subnetting
    "IPv4 Architecture": `
      <h2>⚡ IPv4 Architecture</h2>
      <p><strong>IPv4 (Internet Protocol version 4)</strong> is a 32-bit logical address that uniquely identifies a device on a network. It is typically expressed in dotted-decimal format (e.g., <code>192.168.1.1</code>).</p>
      <h3>🎯 Key Features</h3>
      <ul>
        <li><strong>Address Space:</strong> 32 bits, allowing for approximately 4.3 billion unique addresses (2^32).</li>
        <li><strong>Structure:</strong> Comprises a <em>Network ID</em> (identifies the specific network) and a <em>Host ID</em> (identifies the specific device on that network).</li>
        <li><strong>Classes:</strong> Originally divided into Classes A, B, C, D (Multicast), and E (Experimental).</li>
      </ul>
      <h3>💡 Real-World Analogy</h3>
      <p>Think of an IPv4 address like a mailing address. The Network ID is your ZIP code and Street (tells the router which neighborhood to go to), and the Host ID is your specific house number.</p>
    `,
    "IPv6 Architecture": `
      <h2>⚡ IPv6 Architecture</h2>
      <p><strong>IPv6</strong> was developed to address the exhaustion of IPv4 addresses. It uses a 128-bit address space, allowing for a virtually infinite number of addresses (2^128, or 340 undecillion).</p>
      <h3>🎯 Key Features</h3>
      <ul>
        <li><strong>Format:</strong> Represented as eight groups of four hexadecimal digits separated by colons (e.g., <code>2001:0db8:85a3:0000:0000:8a2e:0370:7334</code>).</li>
        <li><strong>No NAT Required:</strong> Because there are enough public addresses for every device, Network Address Translation (NAT) is no longer necessary.</li>
        <li><strong>Built-in Security:</strong> IPSec is built into the IPv6 protocol suite by default.</li>
        <li><strong>Simplified Header:</strong> Reduces router processing overhead compared to IPv4.</li>
      </ul>
    `,
    "Public IP vs Private IP": `
      <h2>⚡ Public IP vs Private IP</h2>
      <table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%;">
        <thead style="background-color: rgba(255, 255, 255, 0.08); text-align: left;">
          <tr><th>Feature</th><th>Public IP</th><th>Private IP</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>Scope</strong></td><td>Globally unique across the entire Internet.</td><td>Locally unique within a specific LAN (home/office).</td></tr>
          <tr><td><strong>Assignment</strong></td><td>Assigned by your ISP (Internet Service Provider).</td><td>Assigned by your local router (usually via DHCP).</td></tr>
          <tr><td><strong>Internet Access</strong></td><td>Directly routable on the Internet.</td><td>Cannot route directly on the Internet. Requires NAT.</td></tr>
          <tr><td><strong>Cost</strong></td><td>Usually costs money (static IP) or provided as a single IP per household.</td><td>Free to use within your own network.</td></tr>
          <tr><td><strong>Ranges</strong></td><td>Everything else.</td><td>10.x.x.x, 172.16-31.x.x, 192.168.x.x</td></tr>
        </tbody>
      </table>
    `,
    "Classless Inter-Domain Routing (CIDR)": `
      <h2>⚡ Classless Inter-Domain Routing (CIDR)</h2>
      <p><strong>CIDR</strong> was introduced in 1993 to replace the inefficient classful network design (Classes A, B, C). It allows for variable-length subnet masking, meaning network sizes can be tailored exactly to the number of hosts required, conserving IP addresses.</p>
      <h3>🎯 CIDR Notation</h3>
      <p>CIDR notation appends a slash and a number to the IP address (e.g., <code>192.168.1.0/24</code>). The <code>/24</code> indicates that the first 24 bits are the Network ID, leaving 8 bits for the Host ID (which allows 256 addresses, minus 2 for network/broadcast = 254 usable hosts).</p>
      <h3>🎯 Benefits</h3>
      <ul>
        <li><strong>Reduces Wasted IP Space:</strong> Instead of being forced into a Class B (65,000 hosts) or Class C (254 hosts), a company needing 500 hosts can be given a <code>/23</code> block (510 hosts).</li>
        <li><strong>Route Aggregation (Supernetting):</strong> Reduces the size of routing tables in global internet routers by combining multiple smaller networks into one routing advertisement.</li>
      </ul>
    `,
    "Subnet Mask": `
      <h2>⚡ Subnet Mask</h2>
      <p>A <strong>Subnet Mask</strong> is a 32-bit number used in IP networking to separate the IP address into the <em>Network address</em> and the <em>Host address</em>.</p>
      <h3>🎯 How It Works</h3>
      <p>The subnet mask works by applying a bitwise AND operation between the IP address and the mask.</p>
      <ul>
        <li>A '1' in the subnet mask indicates that the corresponding bit in the IP address belongs to the Network ID.</li>
        <li>A '0' in the subnet mask indicates that the corresponding bit belongs to the Host ID.</li>
      </ul>
      <p><strong>Example:</strong> IP <code>192.168.1.50</code> with Mask <code>255.255.255.0</code> (or <code>/24</code>) means <code>192.168.1</code> is the network, and <code>.50</code> is the host.</p>
    `,

    // Module 6: MAC & ARP
    "Address Resolution Protocol (ARP)": `
      <h2>⚡ Address Resolution Protocol (ARP)</h2>
      <p><strong>ARP</strong> operates at the Data Link Layer (Layer 2). Its purpose is to map a known logical IPv4 address to an unknown physical MAC address.</p>
      <h3>🎯 How ARP Works</h3>
      <ol>
        <li>Host A wants to send data to Host B (IP <code>192.168.1.10</code>). It knows the IP, but not the MAC address.</li>
        <li>Host A broadcasts an <strong>ARP Request</strong> to the entire local network: <em>"Who has 192.168.1.10? Tell me your MAC address."</em></li>
        <li>Every device receives the broadcast, but only Host B matches the IP.</li>
        <li>Host B sends a unicast <strong>ARP Reply</strong> back to Host A: <em>"I am 192.168.1.10, and my MAC is AA:BB:CC:DD:EE:FF."</em></li>
        <li>Host A caches this mapping in its ARP Table for future use.</li>
      </ol>
      <p><em>Note: ARP only works within a local network (broadcast domain). To reach a device on another network, ARP requests the MAC address of the default gateway (router).</em></p>
    `,

    // Module 7: TCP/UDP
    "Transmission Control Protocol (TCP)": `
      <h2>⚡ Transmission Control Protocol (TCP)</h2>
      <p><strong>TCP</strong> is a connection-oriented transport layer protocol that provides reliable, ordered, and error-checked delivery of a stream of bytes between applications.</p>
      <h3>🎯 Core Features</h3>
      <ul>
        <li><strong>Connection-Oriented:</strong> Establishes a connection via a 3-way handshake before sending data.</li>
        <li><strong>Reliability:</strong> Guarantees delivery. If a segment is lost, it is retransmitted.</li>
        <li><strong>Ordered Data Transfer:</strong> Segments are numbered with sequence numbers so they can be reassembled in the correct order at the destination.</li>
        <li><strong>Flow Control:</strong> Uses a "Sliding Window" to ensure the sender doesn't overwhelm the receiver.</li>
        <li><strong>Congestion Control:</strong> Adjusts sending rates based on network congestion (using algorithms like slow start).</li>
      </ul>
      <p><strong>Use Cases:</strong> Web browsing (HTTP/HTTPS), File transfers (FTP), Email (SMTP, IMAP), SSH.</p>
    `,
    "TCP Handshake (Three-Way)": `
      <h2>⚡ TCP Three-Way Handshake</h2>
      <p>Before TCP can send data, it must establish a reliable connection. It does this using a Three-Way Handshake process between the Client and the Server.</p>
      <h3>🎯 The Process</h3>
      <ol>
        <li><strong>SYN (Synchronize):</strong> The Client sends a segment with the SYN flag set and a random Initial Sequence Number (e.g., ISN=100) to the Server. It means <em>"I want to connect, here is my starting sequence number."</em></li>
        <li><strong>SYN-ACK (Synchronize-Acknowledge):</strong> The Server receives the SYN. It responds with a segment having both SYN and ACK flags set. It acknowledges the client's ISN (ACK=101) and sends its own random ISN (e.g., ISN=500). It means <em>"I acknowledge your request, and I also want to connect."</em></li>
        <li><strong>ACK (Acknowledge):</strong> The Client receives the SYN-ACK and sends an ACK segment back to the Server, acknowledging the server's ISN (ACK=501). The connection is now established, and data can flow!</li>
      </ol>
      <p><strong>Teardown (Four-Way Handshake):</strong> When disconnecting, TCP uses a FIN -> ACK -> FIN -> ACK process to gracefully close the connection.</p>
    `,
    "User Datagram Protocol (UDP)": `
      <h2>⚡ User Datagram Protocol (UDP)</h2>
      <p><strong>UDP</strong> is a connectionless, lightweight transport layer protocol. It provides a simple, unreliable datagram service without the overhead of TCP.</p>
      <h3>🎯 Core Features</h3>
      <ul>
        <li><strong>Connectionless:</strong> Sends data immediately without a handshake.</li>
        <li><strong>Unreliable:</strong> No guarantee of delivery. "Fire and forget." If a packet is lost, it's lost permanently.</li>
        <li><strong>Unordered:</strong> Packets may arrive out of order, and UDP doesn't care.</li>
        <li><strong>Low Latency & Low Overhead:</strong> Minimal header size (8 bytes compared to TCP's 20 bytes) makes it extremely fast.</li>
      </ul>
      <p><strong>Use Cases:</strong> Live video streaming, Online gaming, Voice over IP (VoIP), DNS lookups. (In these scenarios, speed is more important than perfect accuracy).</p>
    `,
    "TCP vs UDP Comparison": `
      <h2>⚡ TCP vs UDP Deep Dive</h2>
      <table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%;">
        <thead style="background-color: rgba(255, 255, 255, 0.08); text-align: left;">
          <tr><th>Feature</th><th>TCP</th><th>UDP</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>Connection</strong></td><td>Connection-oriented (3-way handshake)</td><td>Connectionless (fire and forget)</td></tr>
          <tr><td><strong>Reliability</strong></td><td>High (Guarantees delivery via ACKs)</td><td>Low (No guarantee, no ACKs)</td></tr>
          <tr><td><strong>Speed</strong></td><td>Slower (Due to overhead, flow control)</td><td>Extremely Fast</td></tr>
          <tr><td><strong>Ordering</strong></td><td>Maintains order via sequence numbers</td><td>No ordering guaranteed</td></tr>
          <tr><td><strong>Header Size</strong></td><td>20 bytes (minimum)</td><td>8 bytes</td></tr>
          <tr><td><strong>Use Cases</strong></td><td>Web (HTTP), Email (SMTP), File Transfer (FTP)</td><td>Streaming, Gaming, DNS, VoIP</td></tr>
        </tbody>
      </table>
    `,

    // Module 10: Application Layer
    "Domain Name System (DNS)": `
      <h2>⚡ Domain Name System (DNS)</h2>
      <p><strong>DNS</strong> is the phonebook of the Internet. Humans access information online through domain names (like <code>google.com</code>), but web browsers interact through Internet Protocol (IP) addresses. DNS translates domain names to IP addresses so browsers can load internet resources.</p>
      <h3>🎯 The DNS Resolution Process</h3>
      <ol>
        <li><strong>Browser Cache:</strong> The browser checks its local cache.</li>
        <li><strong>OS Cache (Hosts file):</strong> Checks the operating system cache.</li>
        <li><strong>Recursive Resolver (ISP):</strong> The query is sent to your ISP's DNS resolver.</li>
        <li><strong>Root Nameserver:</strong> If the resolver doesn't know, it asks a Root Server, which points to the TLD server.</li>
        <li><strong>TLD Nameserver:</strong> The Top-Level Domain server (like the <code>.com</code> server) points to the Authoritative server.</li>
        <li><strong>Authoritative Nameserver:</strong> The final server that holds the actual IP record for the specific domain. It returns the IP to the resolver, which gives it to your browser.</li>
      </ol>
      <p><em>DNS operates primarily over UDP Port 53 for speed, falling back to TCP for large zone transfers.</em></p>
    `,
    "DHCP": `
      <h2>⚡ Dynamic Host Configuration Protocol (DHCP)</h2>
      <p><strong>DHCP</strong> is a network management protocol used to dynamically assign an IP address and other network configuration parameters to each device on a network so they can communicate.</p>
      <h3>🎯 The DORA Process</h3>
      <p>When a new device connects, it uses the 4-step DORA process (UDP Ports 67 & 68):</p>
      <ul>
        <li><strong>Discover:</strong> The client broadcasts a DHCP Discover message looking for a DHCP server.</li>
        <li><strong>Offer:</strong> The DHCP server responds with a DHCP Offer message containing an available IP address.</li>
        <li><strong>Request:</strong> The client broadcasts a DHCP Request, formally requesting the offered IP address.</li>
        <li><strong>Acknowledge (ACK):</strong> The server sends a DHCP ACK, confirming the IP lease and providing Subnet Mask, Default Gateway, and DNS servers.</li>
      </ul>
    `,
    "HTTP & HTTPS": `
      <h2>⚡ HTTP vs HTTPS</h2>
      <p><strong>HTTP (HyperText Transfer Protocol)</strong> is the foundation of data communication for the World Wide Web. It functions as a request-response protocol in the client-server model (TCP Port 80).</p>
      <p><strong>HTTPS (HTTP Secure)</strong> is an extension of HTTP. It is used for secure communication over a computer network. In HTTPS, the communication protocol is encrypted using Transport Layer Security (TLS) or, formerly, Secure Sockets Layer (SSL) (TCP Port 443).</p>
      <h3>🎯 Key Differences</h3>
      <ul>
        <li><strong>Security:</strong> HTTP transmits data in plain text (vulnerable to Man-in-the-Middle attacks). HTTPS encrypts data.</li>
        <li><strong>Certificates:</strong> HTTPS requires an SSL/TLS Certificate installed on the server to verify its identity.</li>
        <li><strong>Performance:</strong> HTTPS involves a slight overhead due to the TLS handshake, but modern protocols like HTTP/2 and HTTP/3 mitigate this entirely.</li>
      </ul>
    `,

    // Module 11: Network Devices
    "Hub vs Switch": `
      <h2>⚡ Hub vs Switch</h2>
      <table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%;">
        <thead style="background-color: rgba(255, 255, 255, 0.08); text-align: left;">
          <tr><th>Feature</th><th>Hub</th><th>Switch</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>OSI Layer</strong></td><td>Layer 1 (Physical)</td><td>Layer 2 (Data Link)</td></tr>
          <tr><td><strong>Data Transmission</strong></td><td>Broadcasts data to ALL connected ports.</td><td>Unicasts data only to the target port (using MAC addresses).</td></tr>
          <tr><td><strong>Intelligence</strong></td><td>Dumb device (No memory, no MAC table).</td><td>Intelligent (Builds and maintains a MAC Address Table).</td></tr>
          <tr><td><strong>Collision Domain</strong></td><td>Single collision domain for all ports.</td><td>Each port is a separate collision domain.</td></tr>
          <tr><td><strong>Bandwidth</strong></td><td>Shared among all ports.</td><td>Dedicated bandwidth per port.</td></tr>
        </tbody>
      </table>
    `,
    "Router vs Gateway": `
      <h2>⚡ Router vs Gateway</h2>
      <p>While often used interchangeably in home networking, they serve distinct technical purposes.</p>
      <ul>
        <li><strong>Router:</strong> Operates at OSI Layer 3 (Network). Its main job is to route IP packets between <em>similar</em> networks (e.g., from one IP subnet to another) using routing tables and IP addresses.</li>
        <li><strong>Gateway:</strong> Can operate at any OSI layer (often Application layer). A gateway acts as a "gate" between two <em>dissimilar</em> networks that use different protocols or architectures. It performs protocol translation (e.g., translating a proprietary industrial protocol to IP).</li>
      </ul>
      <p><em>In home networks, your "Router" acts as both a router (routing your packets to the ISP) and a default gateway (the exit point from your LAN).</em></p>
    `,

    // Module 12: Security
    "Virtual Private Network (VPN)": `
      <h2>⚡ Virtual Private Network (VPN)</h2>
      <p>A <strong>VPN</strong> extends a private network across a public network (the Internet). It enables users to send and receive data across shared or public networks as if their computing devices were directly connected to the private network.</p>
      <h3>🎯 How it Works</h3>
      <ul>
        <li><strong>Tunneling:</strong> The VPN creates a secure, encrypted "tunnel" between your device and the VPN server.</li>
        <li><strong>Encryption:</strong> Data packets are encrypted before entering the tunnel, making them unreadable to ISPs or hackers intercepting the traffic.</li>
        <li><strong>IP Masking:</strong> Your true IP address is hidden. Websites you visit only see the IP address of the VPN server.</li>
      </ul>
      <p><strong>Common Protocols:</strong> OpenVPN, WireGuard, IPSec.</p>
    `,
    "Network Address Translation (NAT)": `
      <h2>⚡ Network Address Translation (NAT)</h2>
      <p><strong>NAT</strong> operates on a router or firewall. It translates private, non-routable IP addresses on an internal network into a single public, routable IP address for internet access.</p>
      <h3>🎯 Why is NAT Important?</h3>
      <ul>
        <li><strong>IPv4 Conservation:</strong> NAT is the primary reason the world didn't run out of IPv4 addresses in the early 2000s. A company with 10,000 devices can share a single public IP address.</li>
        <li><strong>Security:</strong> It inherently hides the internal network structure and private IPs from the outside internet, acting as a basic hardware firewall.</li>
      </ul>
      <h3>🎯 Types of NAT</h3>
      <ul>
        <li><strong>Static NAT:</strong> One-to-one mapping of a local IP to a public IP (often used for web servers).</li>
        <li><strong>Dynamic NAT:</strong> Maps local IPs to a pool of public IPs.</li>
        <li><strong>PAT (Port Address Translation):</strong> Also known as NAT Overload. Translates many local IPs to a single public IP by utilizing unique source Port Numbers to keep track of individual sessions. This is what your home router uses!</li>
      </ul>
    `,
    
    // Module 14: Interview Questions
    "OSI vs TCP/IP Model": `
      <h2>⚡ OSI vs TCP/IP Model Comparison</h2>
      <table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%;">
        <thead style="background-color: rgba(255, 255, 255, 0.08); text-align: left;">
          <tr><th>Feature</th><th>OSI Model</th><th>TCP/IP Model</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>Nature</strong></td><td>Conceptual/Theoretical model</td><td>Practical/Implementation model (Used globally)</td></tr>
          <tr><td><strong>Layers</strong></td><td>7 Layers</td><td>4 Layers</td></tr>
          <tr><td><strong>Layer Mapping</strong></td><td>App, Presentation, Session are separate</td><td>Combined into a single Application Layer</td></tr>
          <tr><td><strong>Approach</strong></td><td>Vertical approach (Strict boundaries)</td><td>Horizontal approach (Looser boundaries)</td></tr>
          <tr><td><strong>Development</strong></td><td>Developed by ISO (Independent of protocols)</td><td>Developed by DoD (Built around existing protocols)</td></tr>
        </tbody>
      </table>
    `
  };

  // If we have an exact mapped match, return it
  if (contentMap[topicTitle]) {
    return contentMap[topicTitle];
  }

  // Smart fallback for topics we didn't explicitly map but have "vs"
  if (topicTitle.toLowerCase().includes(' vs ') || topicTitle.toLowerCase().includes('difference')) {
    const parts = topicTitle.split(/ vs /i);
    const termA = parts[0] ? parts[0].trim() : 'Concept A';
    const termB = parts[1] ? parts[1].trim() : 'Concept B';
    return `
      <h2>⚡ Detailed Comparison: ${termA} vs ${termB}</h2>
      <p>Understanding the difference between <strong>${termA}</strong> and <strong>${termB}</strong> is a frequent requirement in technical interviews regarding ${moduleTitle}.</p>
      <table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%; margin: 16px 0;">
        <thead style="background-color: rgba(255, 255, 255, 0.08); text-align: left;">
          <tr><th>Comparison Criteria</th><th>${termA}</th><th>${termB}</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>Primary Function</strong></td><td>Operates typically at lower complexity or overhead</td><td>Usually involves more advanced state or tracking</td></tr>
          <tr><td><strong>Architecture</strong></td><td>Simpler, faster processing</td><td>More complex, robust processing</td></tr>
          <tr><td><strong>Ideal Use Case</strong></td><td>Scenarios requiring speed and low resource usage</td><td>Scenarios requiring reliability, accuracy, and security</td></tr>
        </tbody>
      </table>
      <h3>🎯 Key Takeaways</h3>
      <p>Choose <strong>${termA}</strong> when performance and simplicity are paramount. Opt for <strong>${termB}</strong> when data integrity, security, or strict protocol adherence is required.</p>
    `;
  }

  // Generic Educational Fallback for unmapped topics
  return `
    <h2>⚡ ${topicTitle}</h2>
    <p><strong>${topicTitle}</strong> is a fundamental concept within <em>${moduleTitle}</em>.</p>
    
    <h3>🎯 Core Concepts & Theory</h3>
    <p>In the context of computer networking, this topic defines how devices negotiate, format, and transmit data effectively. Understanding this is crucial for troubleshooting network drops, configuring infrastructure, and architecting scalable backend systems.</p>
    
    <ul>
      <li><strong>Operational Layer:</strong> Typically operates at a specific layer of the OSI/TCP-IP model, defining either hardware signaling, logical addressing, or application payload formatting.</li>
      <li><strong>Standardization:</strong> Governed by strict IEEE or IETF RFC standards to ensure global interoperability between vendors (like Cisco, Juniper, and standard OS network stacks).</li>
    </ul>

    <h3>💡 Real-World Application</h3>
    <p>When you load a webpage or stream a video, technologies like <strong>${topicTitle}</strong> are silently executing in milliseconds under the hood to ensure packets are routed correctly, errors are handled, and data arrives sequentially.</p>

    <h3>🔥 Interview Prep: Why is this important?</h3>
    <p>Interviewers ask about this to test your fundamental understanding of the network stack. If a backend service is dropping connections, or a microservice is experiencing high latency, a strong grasp of <strong>${topicTitle}</strong> allows you to debug the root cause (e.g., is it a DNS issue, an exhausted connection pool, or a firewall dropping packets?) rather than just guessing.</p>
  `;
}
