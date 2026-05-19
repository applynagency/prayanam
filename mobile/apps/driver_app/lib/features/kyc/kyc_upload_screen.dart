import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:image_picker/image_picker.dart';
import 'package:aethon_auth/aethon_auth.dart';

class KycUploadScreen extends ConsumerStatefulWidget {
  const KycUploadScreen({super.key});

  @override
  ConsumerState<KycUploadScreen> createState() => _KycUploadScreenState();
}

class _KycUploadScreenState extends ConsumerState<KycUploadScreen> {
  double _progress = 0;

  Future<void> _upload(String category, String docType, String label) async {
    final file = await ImagePicker().pickImage(source: ImageSource.camera);
    if (file == null) return;

    setState(() => _progress = 0);
    final bytes = await file.readAsBytes();
    final upload = ref.read(uploadRepositoryProvider);
    final presign = await upload.getPresignedUrl(
      category: category,
      fileName: file.name,
      mimeType: 'image/jpeg',
      sizeBytes: bytes.length,
      docType: docType,
    );
    await upload.uploadFileToS3(
      uploadUrl: presign.uploadUrl,
      xFile: file,
      mimeType: 'image/jpeg',
      onProgress: (sent, total) => setState(() => _progress = sent / total),
    );
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('$label uploaded')));
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('KYC documents')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          if (_progress > 0) LinearProgressIndicator(value: _progress),
          _DocTile('Aadhaar', () => _upload('aadhaar', 'AADHAAR', 'Aadhaar')),
          _DocTile('Driving license', () => _upload('kyc', 'LICENSE', 'License')),
          _DocTile('RC', () => _upload('rc', 'RC', 'RC')),
          _DocTile('Insurance', () => _upload('insurance', 'INSURANCE', 'Insurance')),
          _DocTile('Profile photo', () => _upload('profile', 'PROFILE', 'Profile')),
        ],
      ),
    );
  }
}

class _DocTile extends StatelessWidget {
  const _DocTile(this.title, this.onTap);
  final String title;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: ListTile(
        leading: const Icon(Icons.upload_file),
        title: Text(title),
        trailing: const Icon(Icons.chevron_right),
        onTap: onTap,
      ),
    );
  }
}
