require 'json'

package = JSON.parse(
  File.read(
    File.join(__dir__, '..', 'package.json')
  )
)

Pod::Spec.new do |s|
  s.name             = 'itri-upload'
  s.version          = package['version']
  s.summary          = 'Background file upload module for Itri'
  s.description      = 'Native background file uploads for Itri on iOS and Android.'
  s.license           = { :type => 'MIT' }
  s.authors           = { 'Itri' => 'support@challenmemey.com' }
  s.homepage          = 'https://github.com/'
  s.source            = {
    :git => 'https://github.com/placeholder/itri-upload.git',
    :tag => s.version.to_s
  }

  s.platforms = {
    :ios => '15.1'
  }

  s.swift_version = '5.9'
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES'
  }

  s.source_files = "**/*.{h,m,mm,swift,hpp,cpp}"
end
