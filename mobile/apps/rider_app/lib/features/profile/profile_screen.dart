import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:image_picker/image_picker.dart';
import 'package:aethon_auth/aethon_auth.dart';
import '../../providers/rider_providers.dart';

class ProfileScreen extends ConsumerStatefulWidget {
  const ProfileScreen({super.key});

  @override
  ConsumerState<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends ConsumerState<ProfileScreen> {
  final _nameController = TextEditingController();

  Future<void> _uploadAvatar() async {
    final picker = ImagePicker();
    final file = await picker.pickImage(source: ImageSource.gallery, maxWidth: 1024);
    if (file == null) return;

    final upload = ref.read(uploadRepositoryProvider);
    final bytes = await file.readAsBytes();
    final presign = await upload.getPresignedUrl(
      category: 'profile',
      fileName: file.name,
      mimeType: 'image/jpeg',
      sizeBytes: bytes.length,
    );
    await upload.uploadFileToS3(
      uploadUrl: presign.uploadUrl,
      xFile: file,
      mimeType: 'image/jpeg',
    );
    await ref.read(usersRepositoryProvider).updateProfile(avatar: presign.publicUrl);
    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Avatar updated')));
    }
  }

  @override
  Widget build(BuildContext context) {
    final user = ref.watch(riderAuthProvider).user;

    return Scaffold(
      appBar: AppBar(title: const Text('Profile')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Center(
            child: GestureDetector(
              onTap: _uploadAvatar,
              child: CircleAvatar(
                radius: 48,
                backgroundImage: user?.avatar != null ? NetworkImage(user!.avatar!) : null,
                child: user?.avatar == null ? const Icon(Icons.camera_alt, size: 32) : null,
              ),
            ),
          ),
          const SizedBox(height: 24),
          TextField(
            controller: _nameController..text = user?.name ?? '',
            decoration: const InputDecoration(labelText: 'Name'),
          ),
          const SizedBox(height: 16),
          ElevatedButton(
            onPressed: () async {
              await ref.read(usersRepositoryProvider).updateProfile(
                    name: _nameController.text.trim(),
                  );
              if (context.mounted) {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text('Profile saved')),
                );
              }
            },
            child: const Text('Save'),
          ),
          ListTile(
            leading: const Icon(Icons.history),
            title: const Text('Ride history'),
            onTap: () => context.push('/history'),
          ),
          ListTile(
            leading: const Icon(Icons.logout),
            title: const Text('Logout'),
            onTap: () async {
              await ref.read(riderAuthProvider.notifier).logout();
              if (context.mounted) context.go('/login');
            },
          ),
        ],
      ),
    );
  }
}
