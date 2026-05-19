import 'package:flutter/material.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';
import 'package:aethon_core/aethon_core.dart';

class LiveMapWidget extends StatefulWidget {
  const LiveMapWidget({
    super.key,
    this.pickup,
    this.drop,
    this.polylinePoints = const [],
    this.driverPosition,
    this.onMapCreated,
    this.followDriver = false,
    this.height,
  });

  final PlaceModel? pickup;
  final PlaceModel? drop;
  final List<LatLng> polylinePoints;
  final LatLng? driverPosition;
  final void Function(GoogleMapController)? onMapCreated;
  final bool followDriver;
  final double? height;

  @override
  State<LiveMapWidget> createState() => _LiveMapWidgetState();
}

class _LiveMapWidgetState extends State<LiveMapWidget> {
  GoogleMapController? _controller;
  Set<Marker> _markers = {};
  Set<Polyline> _polylines = {};

  @override
  void didUpdateWidget(covariant LiveMapWidget oldWidget) {
    super.didUpdateWidget(oldWidget);
    _syncOverlays();
    if (widget.followDriver && widget.driverPosition != null) {
      _controller?.animateCamera(CameraUpdate.newLatLng(widget.driverPosition!));
    }
  }

  void _syncOverlays() {
    final markers = <Marker>{};
    if (widget.pickup != null) {
      markers.add(
        Marker(
          markerId: const MarkerId('pickup'),
          position: LatLng(widget.pickup!.lat, widget.pickup!.lng),
          icon: BitmapDescriptor.defaultMarkerWithHue(BitmapDescriptor.hueViolet),
          infoWindow: InfoWindow(title: 'Pickup', snippet: widget.pickup!.address),
        ),
      );
    }
    if (widget.drop != null) {
      markers.add(
        Marker(
          markerId: const MarkerId('drop'),
          position: LatLng(widget.drop!.lat, widget.drop!.lng),
          icon: BitmapDescriptor.defaultMarkerWithHue(BitmapDescriptor.hueGreen),
          infoWindow: InfoWindow(title: 'Drop', snippet: widget.drop!.address),
        ),
      );
    }
    if (widget.driverPosition != null) {
      markers.add(
        Marker(
          markerId: const MarkerId('driver'),
          position: widget.driverPosition!,
          icon: BitmapDescriptor.defaultMarkerWithHue(BitmapDescriptor.hueAzure),
        ),
      );
    }

    final polylines = <Polyline>{};
    if (widget.polylinePoints.length >= 2) {
      polylines.add(
        Polyline(
          polylineId: const PolylineId('route'),
          points: widget.polylinePoints,
          color: AethonColors.primary,
          width: 5,
        ),
      );
    }

    setState(() {
      _markers = markers;
      _polylines = polylines;
    });
  }

  @override
  Widget build(BuildContext context) {
    final initial = widget.pickup != null
        ? LatLng(widget.pickup!.lat, widget.pickup!.lng)
        : const LatLng(28.6139, 77.2090);

    return SizedBox(
      height: widget.height ?? 280,
      child: ClipRRect(
        borderRadius: BorderRadius.circular(16),
        child: GoogleMap(
          initialCameraPosition: CameraPosition(target: initial, zoom: 14),
          markers: _markers,
          polylines: _polylines,
          myLocationEnabled: true,
          myLocationButtonEnabled: false,
          zoomControlsEnabled: false,
          mapToolbarEnabled: false,
          onMapCreated: (c) {
            _controller = c;
            widget.onMapCreated?.call(c);
            _syncOverlays();
          },
        ),
      ),
    );
  }
}
