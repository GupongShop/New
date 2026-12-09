// lib/device_dashboard.dart — DASHBOARD THEME + PASTEL ICONS
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:flutter/services.dart';
import 'dart:convert';
import 'dart:async';
import 'dart:math';
import 'package:video_player/video_player.dart';
import 'package:socket_io_client/socket_io_client.dart' as IO;
import 'package:font_awesome_flutter/font_awesome_flutter.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'config/app_config.dart';

class DeviceDashboardPage extends StatefulWidget {
  final String username;
  const DeviceDashboardPage({super.key, required this.username});
  @override
  State<DeviceDashboardPage> createState() => _DeviceDashboardPageState();
}

class _DeviceDashboardPageState extends State<DeviceDashboardPage>
    with TickerProviderStateMixin {
  List<dynamic> _devices = [];
  bool _isLoading = true;
  Timer? _timer;
  String? _sessionKey;
  bool _isLoadingUid = false;

  late VideoPlayerController _videoController;
  bool _videoInitialized = false;
  bool _videoError = false;

  final TextEditingController _searchController = TextEditingController();
  String _searchQuery = "";

  late IO.Socket _socket;

  late AnimationController _glowController;
  late AnimationController _fadeController;
  late AnimationController _rotateController;
  late Animation<double> _glowAnimation;
  late Animation<double> _fadeAnimation;
  late Animation<double> _rotateAnimation;

  // ═══ TEMA ═══
  static const Color bgDark = Color(0xFF12041A);
  static const Color bgSurface = Color(0xFF1C0A2E);
  static const Color bgCard = Color(0xFF1E0B33);
  static const Color accentPurple = Color(0xFF9C27B0);
  static const Color accentPurpleLight = Color(0xFFBA68C8);
  static const Color accentPurpleDark = Color(0xFF6A1B9A);
  static const Color accentBlue = Color(0xFF4FC3F7);
  static const Color accentBlueLight = Color(0xFF81D4FA);
  static const Color accentPink = Color(0xFFE91E63);
  static const Color greenOk = Color(0xFF00E676);
  static const Color warning = Color(0xFFFFCA28);
  static const Color danger = Color(0xFFFF1744);
  static const Color textPrimary = Color(0xFFF5EDE6);
  static const Color textSecondary = Color(0xFFB39DDB);
  static const Color textMuted = Color(0xFF8E7BB5);

  static const Color pastelPink = Color(0xFFF8BBD0);
  static const Color pastelPurple = Color(0xFFD1C4E9);
  static const Color pastelBlue = Color(0xFFB3E5FC);
  static const Color pastelGreen = Color(0xFFB9F6CA);
  static const Color pastelYellow = Color(0xFFFFF9C4);
  static const Color pastelOrange = Color(0xFFFFCCBC);
  static const Color pastelCyan = Color(0xFFB2EBF2);

  @override
  void initState() {
    super.initState();
    _initializeAnimations();
    _initializeVideo();
    _loadTokenAndFetch();
    _initSocket();

    _timer = Timer.periodic(const Duration(seconds: 10), (_) {
      if (mounted) _fetchDevices();
    });

    _searchController.addListener(() {
      setState(() => _searchQuery = _searchController.text);
    });
  }

  void _initializeAnimations() {
    _glowController = AnimationController(
      duration: const Duration(milliseconds: 2500), vsync: this,
    )..repeat(reverse: true);
    _glowAnimation = Tween<double>(begin: 0.3, end: 1.0).animate(
      CurvedAnimation(parent: _glowController, curve: Curves.easeInOutSine));

    _fadeController = AnimationController(
      duration: const Duration(milliseconds: 1200), vsync: this);
    _fadeAnimation = Tween<double>(begin: 0.0, end: 1.0).animate(
      CurvedAnimation(parent: _fadeController, curve: Curves.easeOutCubic));
    _fadeController.forward();

    _rotateController = AnimationController(
      duration: const Duration(seconds: 20), vsync: this)..repeat();
    _rotateAnimation = Tween<double>(begin: 0, end: 1).animate(
      CurvedAnimation(parent: _rotateController, curve: Curves.linear));
  }

  void _initSocket() {
    try {
      _socket = IO.io(
        AppConfig.baseUrl,
        IO.OptionBuilder()
            .setTransports(['websocket'])
            .setPath('/socket.io')
            .setQuery({
              'type': 'admin',
              'id': 'ADMIN_PANEL',
              'token': _sessionKey ?? '',
            })
            .enableAutoConnect()
            .build(),
      );

      _socket.onConnect((_) {
        debugPrint("[+] Admin Socket Connected");
        _fetchDevices();
      });

      // ── DEVICES UPDATE (control.dart style) ──
      _socket.on('devices:update', (data) {
        if (mounted) {
          setState(() {
            _devices = List<dynamic>.from(data);
            _isLoading = false;
          });
        }
      });

      // ── targets_list (legacy fallback) ──
      _socket.on('targets_list', (data) {
        if (mounted && data['targets'] != null) {
          setState(() {
            _devices = List<dynamic>.from(data['targets']);
            _isLoading = false;
          });
        }
      });

      _socket.on('heartbeat', (data) {
        if (mounted) {
          setState(() {
            int index = _devices.indexWhere(
                (d) => d['uid'] == data['uid'] || d['id'] == data['deviceId']);
            if (index != -1) {
              _devices[index]['battery'] = data['battery'];
              _devices[index]['status'] = data['status'] ?? 'Online';
            }
          });
        }
      });

      _socket.connect();
    } catch (e) {
      debugPrint("Socket error: $e");
    }
  }

  void _initializeVideo() {
    try {
      _videoController = VideoPlayerController.asset('assets/videos/banner.mp4')
        ..initialize().then((_) {
          if (mounted) {
            setState(() => _videoInitialized = true);
            _videoController.setLooping(true);
            _videoController.play();
            _videoController.setVolume(0);
          }
        }).catchError((error) {
          debugPrint('Video init error: $error');
          if (mounted) setState(() => _videoError = true);
        });
    } catch (e) {
      if (mounted) setState(() => _videoError = true);
    }
  }

  // ═══ LOAD TOKEN (control.dart style) ═══
  Future<void> _loadTokenAndFetch() async {
    setState(() => _isLoadingUid = true);
    try {
      final prefs = await SharedPreferences.getInstance();
      _sessionKey = prefs.getString("key");
      setState(() => _isLoadingUid = false);
      await _fetchDevices();
    } catch (e) {
      debugPrint("Error loading token: $e");
      setState(() => _isLoadingUid = false);
    }
  }

  // ═══ FETCH DEVICES (control.dart style) ═══
  Future<void> _fetchDevices() async {
    if (_sessionKey == null) {
      if (mounted) setState(() => _isLoading = false);
      return;
    }
    try {
      final response = await http.get(
        Uri.parse("${AppConfig.baseUrl}/api/list-targets"),
        headers: {"x-auth-token": _sessionKey!},
      );

      if (response.statusCode == 200 && mounted) {
        setState(() {
          _devices = jsonDecode(response.body);
          _isLoading = false;
        });
      } else if (response.statusCode == 401) {
        // Token expired
        debugPrint("Token expired — redirect to login");
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text("Sesi berakhir. Silakan login ulang."),
              backgroundColor: danger,
            ),
          );
        }
      }
    } catch (e) {
      debugPrint("Error fetching devices: $e");
      if (mounted) setState(() => _isLoading = false);
    }
  }

  List<dynamic> get _filteredDevices {
    if (_searchQuery.isEmpty) return _devices;
    return _devices.where((d) {
      String searchStr =
          "${d['model']} ${d['id']} ${d['name']} ${d['androidVersion']}".toLowerCase();
      return searchStr.contains(_searchQuery.toLowerCase());
    }).toList();
  }

  // ─── device considered online if status != Offline ───
  bool _isDeviceReallyOnline(dynamic device) {
    final status = device['status']?.toString() ?? '';
    if (status == 'Offline') return false;
    return true;
  }

  void _copyUID(String uid) {
    Clipboard.setData(ClipboardData(text: uid));
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Row(children: [
          Container(
            padding: const EdgeInsets.all(3),
            decoration: const BoxDecoration(color: pastelGreen, shape: BoxShape.circle),
            child: const Icon(Icons.check, color: accentPurpleDark, size: 12),
          ),
          const SizedBox(width: 8),
          const Text('DEVICE ID DISALIN!',
              style: TextStyle(color: Colors.white, fontWeight: FontWeight.w900,
                  fontFamily: 'Rajdhani', fontSize: 11)),
        ]),
        backgroundColor: accentPurple,
        duration: const Duration(seconds: 2),
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
    );
  }

  @override
  void dispose() {
    _timer?.cancel();
    try { _socket.disconnect(); _socket.dispose(); } catch (_) {}
    _videoController.dispose();
    _searchController.dispose();
    _glowController.dispose();
    _fadeController.dispose();
    _rotateController.dispose();
    super.dispose();
  }

  // ═══════════════════════════════════════════════════════════════
  // BACKGROUND
  // ═══════════════════════════════════════════════════════════════
  Widget _buildAnimatedBackground() {
    return Stack(children: [
      Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topCenter, end: Alignment.bottomCenter,
            colors: [Color(0xFF2A0B4A), Color(0xFF12041A), Color(0xFF0A0212)],
          ),
        ),
      ),
      Positioned(top: -100, right: -100, child: AnimatedBuilder(
        animation: _rotateController,
        builder: (_, __) => Transform.rotate(
          angle: _rotateController.value * 6.28,
          child: Container(
            width: 300, height: 300,
            decoration: BoxDecoration(shape: BoxShape.circle,
              gradient: RadialGradient(colors: [
                accentPurple.withOpacity(0.25),
                accentBlue.withOpacity(0.1),
                Colors.transparent,
              ], stops: const [0.0, 0.5, 1.0])),
          ),
        ),
      )),
      Positioned(bottom: -80, left: -80, child: AnimatedBuilder(
        animation: _rotateController,
        builder: (_, __) => Transform.rotate(
          angle: -_rotateController.value * 6.28,
          child: Container(
            width: 260, height: 260,
            decoration: BoxDecoration(shape: BoxShape.circle,
              gradient: RadialGradient(colors: [
                accentBlue.withOpacity(0.2),
                accentPurple.withOpacity(0.1),
                Colors.transparent,
              ], stops: const [0.0, 0.5, 1.0])),
          ),
        ),
      )),
    ]);
  }

  // ═══ UID SECTION (uses session token now) ═══
  Widget _buildUIDGeneratorSection() {
    final String? uid = _sessionKey;
    return Container(
      margin: const EdgeInsets.fromLTRB(16, 8, 16, 12),
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          begin: Alignment.topLeft, end: Alignment.bottomRight,
          colors: [bgCard, bgSurface],
        ),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: accentPurple, width: 1.3),
        boxShadow: [
          BoxShadow(color: Colors.black.withOpacity(0.5), blurRadius: 14, offset: const Offset(0, 8)),
          BoxShadow(color: accentPurple.withOpacity(0.3), blurRadius: 16, spreadRadius: 1),
          BoxShadow(color: accentBlue.withOpacity(0.15), blurRadius: 22, spreadRadius: 3),
        ],
      ),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(
              color: pastelYellow,
              borderRadius: BorderRadius.circular(10),
              border: Border.all(color: Colors.white30, width: 1),
              boxShadow: [BoxShadow(color: pastelYellow.withOpacity(0.8), blurRadius: 12, spreadRadius: 1)],
            ),
            child: const Icon(Icons.vpn_key_rounded, color: accentPurpleDark, size: 18),
          ),
          const SizedBox(width: 10),
          const Text("SESSION KEY", style: TextStyle(color: Colors.white, fontSize: 15,
              fontWeight: FontWeight.w900, fontFamily: "Orbitron", letterSpacing: 2)),
          const Spacer(),
          if (uid != null)
            GestureDetector(
              onTap: () => _copyUID(uid),
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
                decoration: BoxDecoration(
                  gradient: const LinearGradient(colors: [accentPurple, accentBlue]),
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: Colors.white.withOpacity(0.3), width: 1),
                  boxShadow: [BoxShadow(color: accentPurple.withOpacity(0.5), blurRadius: 12, spreadRadius: 1)],
                ),
                child: const Row(mainAxisSize: MainAxisSize.min, children: [
                  Icon(Icons.copy_rounded, color: Colors.white, size: 14),
                  SizedBox(width: 4),
                  Text("SALIN", style: TextStyle(color: Colors.white, fontSize: 10,
                      fontWeight: FontWeight.w900, fontFamily: "Orbitron", letterSpacing: 1)),
                ]),
              ),
            ),
        ]),
        const SizedBox(height: 12),
        if (_isLoadingUid)
          const Center(child: Padding(
            padding: EdgeInsets.all(8.0),
            child: CircularProgressIndicator(color: accentPurple, strokeWidth: 2),
          ))
        else if (uid != null)
          Container(
            width: double.infinity,
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
            decoration: BoxDecoration(
              color: bgSurface,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: accentBlue.withOpacity(0.4), width: 1.2),
              boxShadow: [BoxShadow(color: accentBlue.withOpacity(0.2), blurRadius: 10)],
            ),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Row(children: [
                Expanded(child: Text(
                  uid.length > 22 ? "${uid.substring(0, 22)}…" : uid,
                  style: const TextStyle(color: Colors.white, fontSize: 14,
                      fontWeight: FontWeight.w900, fontFamily: "ShareTechMono", letterSpacing: 1,
                      shadows: [Shadow(color: Colors.black, blurRadius: 3)]),
                )),
                GestureDetector(
                  onTap: () => _copyUID(uid),
                  child: Container(
                    padding: const EdgeInsets.all(5),
                    decoration: BoxDecoration(
                      color: pastelBlue, shape: BoxShape.circle,
                      boxShadow: [BoxShadow(color: pastelBlue.withOpacity(0.7), blurRadius: 8)],
                    ),
                    child: const Icon(Icons.copy_rounded, color: accentPurpleDark, size: 14),
                  ),
                ),
              ]),
              const SizedBox(height: 6),
              Text("Token sesi aktif untuk akun ${widget.username}",
                  style: TextStyle(color: textSecondary.withOpacity(0.7), fontSize: 9,
                      fontWeight: FontWeight.w600, fontFamily: "Rajdhani")),
            ]),
          )
        else
          Text("Token belum tersedia — login ulang",
              style: TextStyle(color: textSecondary.withOpacity(0.6), fontSize: 10, fontFamily: "Rajdhani")),
      ]),
    );
  }

  // ═══ HEADER ═══
  Widget _buildNeonHeader() {
    return Padding(
      padding: const EdgeInsets.fromLTRB(14, 10, 14, 10),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          IconButton(
            onPressed: () => Navigator.of(context).maybePop(),
            icon: const Icon(Icons.arrow_back_ios_new_rounded, color: Colors.white, size: 19),
            tooltip: 'Kembali',
          ),
          const Expanded(child: Text('DEVICE PAGE', style: TextStyle(
            color: Colors.white, fontSize: 17, fontWeight: FontWeight.w900,
            letterSpacing: 2, fontFamily: 'Orbitron'))),
          IconButton(
            onPressed: () { setState(() => _isLoading = true); _fetchDevices(); },
            icon: const Icon(Icons.refresh_rounded, color: accentBlue),
            tooltip: 'Muat ulang',
          ),
        ]),
        Container(
          height: 142, width: double.infinity,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: accentPurple.withOpacity(0.8), width: 1.2),
            boxShadow: [BoxShadow(color: accentPurple.withOpacity(0.22), blurRadius: 20)],
          ),
          child: ClipRRect(
            borderRadius: BorderRadius.circular(19),
            child: Stack(fit: StackFit.expand, children: [
              Image.asset('assets/profiles/banners.png', fit: BoxFit.cover,
                  errorBuilder: (_, __, ___) => Container(color: bgSurface)),
              Container(decoration: const BoxDecoration(
                gradient: LinearGradient(
                  begin: Alignment.centerLeft, end: Alignment.centerRight,
                  colors: [Color(0xE610051C), Color(0x6610051C), Color(0xBB10051C)],
                ),
              )),
              const Positioned(left: 17, bottom: 18, child: Column(
                crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text('EXOTORY PRIME', style: TextStyle(color: accentBlue, fontSize: 9,
                      fontWeight: FontWeight.w900, letterSpacing: 2, fontFamily: 'Orbitron')),
                  SizedBox(height: 5),
                  Text('The Rat Device', style: TextStyle(color: Colors.white, fontSize: 20,
                      fontWeight: FontWeight.w900, letterSpacing: 1, fontFamily: 'Orbitron')),
                ],
              )),
              const Positioned(right: 16, top: 14, child: Icon(
                  Icons.devices_other_rounded, color: Colors.white70, size: 25)),
            ]),
          ),
        ),
      ]),
    );
  }

  // ═══ STAT BOX ═══
  Widget _buildStatBox(String title, String value, Color pastelBg) {
    return Expanded(child: Container(
      constraints: const BoxConstraints(minHeight: 86),
      decoration: BoxDecoration(
        gradient: LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight,
            colors: [bgCard, bgSurface, pastelBg.withOpacity(0.15)]),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: pastelBg.withOpacity(0.7), width: 1.3),
        boxShadow: [
          BoxShadow(color: Colors.black.withOpacity(0.4), blurRadius: 10, offset: const Offset(0, 5)),
          BoxShadow(color: pastelBg.withOpacity(0.4), blurRadius: 14, spreadRadius: 1),
        ],
      ),
      padding: const EdgeInsets.fromLTRB(10, 10, 8, 8),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.center, children: [
        Text(value, style: const TextStyle(color: Colors.white, fontSize: 27, height: 0.9,
            fontWeight: FontWeight.w900, fontFamily: "Rajdhani",
            shadows: [Shadow(color: Colors.black, blurRadius: 3)])),
        const SizedBox(height: 8),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 3),
          decoration: BoxDecoration(color: pastelBg, borderRadius: BorderRadius.circular(6),
              border: Border.all(color: Colors.white.withOpacity(0.4), width: 0.8)),
          child: Text(title, style: const TextStyle(color: accentPurpleDark, fontSize: 8,
              fontWeight: FontWeight.w900, letterSpacing: 1.5, fontFamily: "Orbitron")),
        ),
      ]),
    ));
  }

  // ═══ SEARCH ═══
  Widget _buildSearchBar() {
    return Container(
      decoration: BoxDecoration(
        color: bgCard, borderRadius: BorderRadius.circular(14),
        border: Border.all(color: accentPurple.withOpacity(0.4), width: 1.3),
        boxShadow: [
          BoxShadow(color: Colors.black.withOpacity(0.4), blurRadius: 10, offset: const Offset(0, 5)),
          BoxShadow(color: accentPurple.withOpacity(0.2), blurRadius: 12, spreadRadius: 1),
        ],
      ),
      child: TextField(
        controller: _searchController,
        style: const TextStyle(color: Colors.white, fontSize: 13,
            fontFamily: 'Rajdhani', fontWeight: FontWeight.w700),
        cursorColor: accentPurple,
        decoration: InputDecoration(
          hintText: "SEARCH DEVICE / ID / MODEL",
          hintStyle: TextStyle(color: textMuted.withOpacity(0.6), fontSize: 11,
              fontFamily: 'Rajdhani', fontWeight: FontWeight.w600),
          prefixIcon: Padding(
            padding: const EdgeInsets.all(10),
            child: Container(
              padding: const EdgeInsets.all(5),
              decoration: BoxDecoration(color: pastelPurple, shape: BoxShape.circle,
                  boxShadow: [BoxShadow(color: pastelPurple.withOpacity(0.7), blurRadius: 6)]),
              child: const Icon(Icons.search_rounded, color: accentPurpleDark, size: 14),
            ),
          ),
          suffixIcon: Padding(
            padding: const EdgeInsets.all(10),
            child: Container(
              padding: const EdgeInsets.all(5),
              decoration: BoxDecoration(color: pastelPink, shape: BoxShape.circle,
                  boxShadow: [BoxShadow(color: pastelPink.withOpacity(0.7), blurRadius: 6)]),
              child: const Icon(Icons.tune_rounded, color: accentPurpleDark, size: 14),
            ),
          ),
          border: InputBorder.none,
          contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 15),
        ),
      ),
    );
  }

  // ═══ DEVICE CARD (control.dart schema: id, model/name, battery, androidVersion, sdkVersion) ═══
  Widget _buildDeviceCard(dynamic device, int index) {
    final bool isActive = _isDeviceReallyOnline(device);
    final Color pastelStatus = isActive ? pastelGreen : pastelPink;
    final String model = (device['name'] ?? device['model'] ?? "UNKNOWN DEVICE").toString();
    final String androidVer = device['androidVersion']?.toString() ?? "?";
    final int sdkVer = device['sdkVersion'] ?? 0;
    final String id = (device['id'] ?? "NO-ID").toString();
    final String battery = device['battery']?.toString() ?? "N/A";

    return GestureDetector(
      onTap: () {
        // ── Navigate ke ControlCenterPage (control panel) ──
        Navigator.pushNamed(
          context,
          '/control_panel',
          arguments: {
            "device": device,
            "operator": widget.username,
          },
        );
      },
      child: Container(
        margin: const EdgeInsets.only(bottom: 15),
        decoration: BoxDecoration(
          gradient: const LinearGradient(begin: Alignment.topLeft, end: Alignment.bottomRight,
              colors: [bgCard, bgSurface]),
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: pastelStatus.withOpacity(0.7), width: 1.3),
          boxShadow: [
            BoxShadow(color: Colors.black.withOpacity(0.5), blurRadius: 12, offset: const Offset(0, 6)),
            BoxShadow(color: pastelStatus.withOpacity(0.4), blurRadius: 16, spreadRadius: 1),
          ],
        ),
        child: Column(children: [
          // ─── HEADER STRIP ───
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            decoration: BoxDecoration(
              color: bgDark.withOpacity(0.6),
              borderRadius: const BorderRadius.vertical(top: Radius.circular(15)),
            ),
            child: Row(children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                decoration: BoxDecoration(color: pastelYellow,
                    borderRadius: BorderRadius.circular(4),
                    boxShadow: [BoxShadow(color: pastelYellow.withOpacity(0.7), blurRadius: 6)]),
                child: Text("#${(index + 1).toString().padLeft(2, '0')}",
                    style: const TextStyle(color: accentPurpleDark, fontFamily: "Orbitron",
                        fontWeight: FontWeight.w900, fontSize: 10)),
              ),
              const SizedBox(width: 8),
              Expanded(child: Text("ID: ${id.length > 14 ? '${id.substring(0,14)}…' : id}",
                  maxLines: 1, overflow: TextOverflow.ellipsis,
                  style: TextStyle(color: textSecondary.withOpacity(0.8),
                      fontFamily: "ShareTechMono", fontWeight: FontWeight.w700, fontSize: 9))),
              const SizedBox(width: 4),
              GestureDetector(
                onTap: () => _copyUID(id),
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 3),
                  decoration: BoxDecoration(color: pastelYellow,
                      borderRadius: BorderRadius.circular(6),
                      boxShadow: [BoxShadow(color: pastelYellow.withOpacity(0.7), blurRadius: 6)]),
                  child: const Row(mainAxisSize: MainAxisSize.min, children: [
                    Icon(Icons.copy_rounded, size: 10, color: accentPurpleDark),
                    SizedBox(width: 3),
                    Text("SALIN", style: TextStyle(color: accentPurpleDark, fontSize: 7,
                        fontWeight: FontWeight.w900, fontFamily: "Orbitron", letterSpacing: 0.5)),
                  ]),
                ),
              ),
              const SizedBox(width: 6),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 3),
                decoration: BoxDecoration(color: pastelStatus,
                    borderRadius: BorderRadius.circular(6),
                    border: Border.all(color: Colors.white.withOpacity(0.4), width: 0.8),
                    boxShadow: [BoxShadow(color: pastelStatus.withOpacity(0.7), blurRadius: 6)]),
                child: Text(isActive ? "● ONLINE" : "○ OFFLINE",
                    style: const TextStyle(color: accentPurpleDark, fontFamily: "Orbitron",
                        fontSize: 8, fontWeight: FontWeight.w900, letterSpacing: 1)),
              ),
            ]),
          ),
          // ─── BODY ───
          Padding(
            padding: const EdgeInsets.all(14),
            child: Row(children: [
              Container(
                width: 58, height: 58,
                decoration: BoxDecoration(
                  color: pastelStatus, borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: Colors.white.withOpacity(0.4), width: 1.5),
                  boxShadow: [
                    BoxShadow(color: pastelStatus.withOpacity(0.8), blurRadius: 14, spreadRadius: 1),
                    BoxShadow(color: Colors.black.withOpacity(0.4), blurRadius: 8, offset: const Offset(0, 4)),
                  ],
                ),
                child: const Icon(Icons.smartphone_rounded, color: accentPurpleDark, size: 28),
              ),
              const SizedBox(width: 14),
              Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(model.toUpperCase(), maxLines: 1, overflow: TextOverflow.ellipsis,
                    style: const TextStyle(color: Colors.white, fontSize: 15,
                        fontWeight: FontWeight.w900, fontFamily: "Rajdhani", letterSpacing: 0.7,
                        shadows: [Shadow(color: Colors.black, blurRadius: 3)])),
                const SizedBox(height: 3),
                Text("ANDROID $androidVer • SDK $sdkVer",
                    style: TextStyle(color: textSecondary.withOpacity(0.8), fontSize: 9,
                        fontWeight: FontWeight.w700, fontFamily: "Rajdhani")),
                const SizedBox(height: 7),
                Text(id.length > 24 ? "${id.substring(0, 24)}…" : id,
                    maxLines: 1, overflow: TextOverflow.ellipsis,
                    style: TextStyle(color: textMuted.withOpacity(0.7), fontSize: 8,
                        fontFamily: "ShareTechMono")),
                const SizedBox(height: 5),
                Row(children: [
                  Container(
                    padding: const EdgeInsets.all(3),
                    decoration: BoxDecoration(color: pastelGreen, shape: BoxShape.circle,
                        boxShadow: [BoxShadow(color: pastelGreen.withOpacity(0.7), blurRadius: 4)]),
                    child: const Icon(Icons.battery_charging_full_rounded,
                        color: accentPurpleDark, size: 10),
                  ),
                  const SizedBox(width: 5),
                  Text("$battery%", style: TextStyle(color: textSecondary.withOpacity(0.8),
                      fontSize: 9, fontWeight: FontWeight.w700, fontFamily: "Rajdhani")),
                ]),
              ])),
              const SizedBox(width: 8),
              Container(
                padding: const EdgeInsets.all(6),
                decoration: BoxDecoration(color: pastelPurple, shape: BoxShape.circle,
                    boxShadow: [BoxShadow(color: pastelPurple.withOpacity(0.7), blurRadius: 8)]),
                child: const Icon(Icons.arrow_forward_rounded, color: accentPurpleDark, size: 16),
              ),
            ]),
          ),
        ]),
      ),
    );
  }

  // ═══ FOOTER ═══
  Widget _buildFooter() {
    return Column(children: [
      Container(height: 1, margin: const EdgeInsets.symmetric(horizontal: 20),
          decoration: BoxDecoration(gradient: LinearGradient(colors: [
            Colors.transparent, accentPurple.withOpacity(0.4), Colors.transparent]))),
      const SizedBox(height: 12),
      Row(mainAxisAlignment: MainAxisAlignment.center, children: [
        _buildFooterDot(pastelGreen),
        const SizedBox(width: 8),
        _buildFooterText("ACTIVE"),
        const SizedBox(width: 20),
        Container(width: 1, height: 10, color: accentPurple.withOpacity(0.3)),
        const SizedBox(width: 20),
        Container(
          padding: const EdgeInsets.all(3),
          decoration: BoxDecoration(color: pastelPurple, shape: BoxShape.circle,
              boxShadow: [BoxShadow(color: pastelPurple.withOpacity(0.7), blurRadius: 6)]),
          child: const Icon(Icons.fingerprint, color: accentPurpleDark, size: 10),
        ),
        const SizedBox(width: 20),
        _buildFooterDot(pastelBlue),
        const SizedBox(width: 8),
        _buildFooterText("SECURE"),
      ]),
      const SizedBox(height: 8),
      Text("EXOTORY • DEVICE MANAGEMENT",
          style: TextStyle(color: textMuted.withOpacity(0.4), fontSize: 8,
              letterSpacing: 3, fontFamily: 'Orbitron', fontWeight: FontWeight.w600)),
    ]);
  }

  Widget _buildFooterDot(Color color) => Container(
    width: 5, height: 5,
    decoration: BoxDecoration(color: color, shape: BoxShape.circle,
        boxShadow: [BoxShadow(color: color.withOpacity(0.8), blurRadius: 5)]),
  );

  Widget _buildFooterText(String text) => Text(text,
      style: TextStyle(color: textMuted.withOpacity(0.5), fontSize: 8,
          fontWeight: FontWeight.w700, letterSpacing: 2.5, fontFamily: 'Orbitron'));

  @override
  Widget build(BuildContext context) {
    final int totalCount = _devices.length;
    final int activeCount = _devices.where((d) => _isDeviceReallyOnline(d)).length;
    final int offlineCount = totalCount - activeCount;
    final filteredList = _filteredDevices;

    return Scaffold(
      backgroundColor: bgDark,
      body: Stack(children: [
        _buildAnimatedBackground(),
        SafeArea(child: Column(children: [
          _buildNeonHeader(),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 14),
            child: Row(children: [
              _buildStatBox("TOTAL", totalCount.toString(), pastelPurple),
              const SizedBox(width: 10),
              _buildStatBox("ONLINE", activeCount.toString(), pastelGreen),
              const SizedBox(width: 10),
              _buildStatBox("OFFLINE", offlineCount.toString(), pastelPink),
            ]),
          ),
          _buildUIDGeneratorSection(),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 0, 16, 8),
            child: _buildSearchBar(),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 5),
            child: Row(children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                decoration: BoxDecoration(color: pastelPurple, borderRadius: BorderRadius.circular(6),
                    boxShadow: [BoxShadow(color: pastelPurple.withOpacity(0.7), blurRadius: 6)]),
                child: const Text("TARGETS", style: TextStyle(color: accentPurpleDark, fontSize: 9,
                    fontWeight: FontWeight.w900, letterSpacing: 2, fontFamily: "Orbitron")),
              ),
              const SizedBox(width: 8),
              Text("${filteredList.length} RECORDS", style: TextStyle(color: textSecondary.withOpacity(0.7),
                  fontSize: 9, fontWeight: FontWeight.w700, fontFamily: "Orbitron", letterSpacing: 1)),
              const Spacer(),
              Container(
                padding: const EdgeInsets.all(4),
                decoration: BoxDecoration(color: pastelBlue, shape: BoxShape.circle,
                    boxShadow: [BoxShadow(color: pastelBlue.withOpacity(0.7), blurRadius: 6)]),
                child: const Icon(Icons.drag_indicator_rounded, size: 12, color: accentPurpleDark),
              ),
            ]),
          ),
          Expanded(
            child: _isLoading
                ? const Center(child: CircularProgressIndicator(color: accentPurple, strokeWidth: 3))
                : filteredList.isEmpty
                    ? Center(child: Container(
                        margin: const EdgeInsets.all(24),
                        padding: const EdgeInsets.all(24),
                        decoration: BoxDecoration(
                          gradient: const LinearGradient(begin: Alignment.topLeft,
                              end: Alignment.bottomRight, colors: [bgCard, bgSurface]),
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: pastelPink.withOpacity(0.7), width: 1.3),
                          boxShadow: [
                            BoxShadow(color: Colors.black.withOpacity(0.5), blurRadius: 14, offset: const Offset(0, 8)),
                            BoxShadow(color: pastelPink.withOpacity(0.4), blurRadius: 16, spreadRadius: 1),
                          ],
                        ),
                        child: Column(mainAxisSize: MainAxisSize.min, children: [
                          Container(
                            padding: const EdgeInsets.all(16),
                            decoration: BoxDecoration(color: pastelPink.withOpacity(0.3),
                                shape: BoxShape.circle,
                                border: Border.all(color: pastelPink, width: 2),
                                boxShadow: [BoxShadow(color: pastelPink.withOpacity(0.5), blurRadius: 16)]),
                            child: const Icon(Icons.devices_other_rounded, size: 42, color: pastelPink),
                          ),
                          const SizedBox(height: 12),
                          const Text("NO DEVICES FOUND", style: TextStyle(color: Colors.white,
                              fontWeight: FontWeight.w900, fontSize: 14, fontFamily: "Orbitron", letterSpacing: 1)),
                          const SizedBox(height: 6),
                          Text("Tunggu target terhubung ke server", style: TextStyle(
                              color: textSecondary.withOpacity(0.7), fontWeight: FontWeight.w600,
                              fontSize: 10, fontFamily: "Rajdhani")),
                        ]),
                      ))
                    : FadeTransition(
                        opacity: _fadeAnimation,
                        child: ListView.builder(
                          padding: const EdgeInsets.fromLTRB(16, 6, 16, 16),
                          itemCount: filteredList.length,
                          itemBuilder: (context, index) =>
                              _buildDeviceCard(filteredList[index], index),
                        ),
                      ),
          ),
          _buildFooter(),
          const SizedBox(height: 12),
        ])),
      ]),
    );
  }
}